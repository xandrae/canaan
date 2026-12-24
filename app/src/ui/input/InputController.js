// Keyboard and gamepad play for the whole page: actions from bindings.js drive a
// spatial focus cursor over the existing buttons. The pointer keeps working as
// before; this layer only presses the same buttons the mouse would.
import { actionForKey, actionForButton } from "./bindings.js";
import { controls } from "./controls.js";
import { GamepadReader } from "./Gamepad.js";
import { pickInDirection, nearestTo } from "./spatial.js";

const FOCUSABLE = 'button, a[href], input:not([type="hidden"]), select, textarea, summary, [tabindex]:not([tabindex="-1"])';
const FOCUSABLE_CONTROL = 'button, a, input, select, textarea, summary, [role="button"]';
/** Small badges reachable with Tab or the pointer; the cursor skips them to stay readable. */
const SKIPPED = ".reward-icon, .objective-threat-icon, .v2-objective-info, .token-drag-ghost, .token-tooltip *";
/** Each objective is one stop for the cursor; its focus goes to the useful button. */
const UNIT = ".objective";
const UNIT_PRIMARY = [".objective-target:not(:disabled)", ".objective-name-details", "button:not(:disabled)"];
/** A second action of a place (the altar's offering): one step down from its own place, never on the way elsewhere. */
const UNIT_SECOND = "[data-pay]:not(:disabled)";
/** Zones cycled by the zone actions on the board, in order. */
const ZONES = [".hand-slot", ".board-slot", ".resources-slot", ".game-header"];
/** Buttons that mean "back" on menu-like screens. */
const BACK = '[data-back], [data-cancel], .campaign-menu-back';
/** Buttons living outside #app that the cursor reaches with the board. */
const FLOATING = ".tutorial-bubble:not([hidden]) button:not([hidden])";
/** Buttons a zone jump must not land on by default. */
const RISKY = ".end-turn, [data-menu]";
const TEXT_INPUT = 'input:not([type]), input[type="text"], input[type="search"], input[type="number"], textarea';
/** What Enter already presses in a browser. Boxes and round choices are not: Enter leaves them as they are. */
const NATIVE_ACTIVATION = 'button, a[href], summary, input[type="button"], input[type="submit"]';

const DIRECTION_BUTTONS = { 12: "up", 13: "down", 14: "left", 15: "right" };

function visible(el) {
  if (!el.isConnected || el.closest("[inert]")) return false;
  if (el.disabled) return false;
  // Opacity is ignored on purpose: menus fade in, and their buttons count from the first frame.
  if (el.checkVisibility && !el.checkVisibility({ visibilityProperty: true })) return false;
  const r = el.getBoundingClientRect();
  return r.width >= 6 && r.height >= 6;
}

/** True when this box can still scroll that way. */
function scrollRoom(el, direction) {
  if (direction !== "up" && direction !== "down") return false;
  const room = direction === "down" ? el.scrollHeight - el.clientHeight - el.scrollTop : el.scrollTop;
  if (room < 2) return false;
  return el === document.scrollingElement || /auto|scroll/.test(getComputedStyle(el).overflowY);
}

export class InputController {
  /**
   * @param {HTMLElement} root the game root (#app)
   * @param {{ details?: (el:Element) => boolean, cancel?: () => boolean, onModeChange?: () => void, isBusy?: () => boolean }} hooks
   */
  constructor(root, hooks = {}) {
    this.root = root;
    this.hooks = hooks;
    this.lastRect = null;
    this.lastKey = null;
    this.lastZone = new Map();
    this.capturing = null;
    this.afterSettle = null;
    this.ring = null;

    this.onKeyDown = this.onKeyDown.bind(this);
    this.onCaptureKey = this.onCaptureKey.bind(this);
    addEventListener("keydown", this.onCaptureKey, true);
    this.onPointer = this.onPointer.bind(this);
    this.onFocusIn = this.onFocusIn.bind(this);
    this.onFocusOut = this.onFocusOut.bind(this);
    document.addEventListener("keydown", this.onKeyDown);
    document.addEventListener("pointermove", this.onPointer, { passive: true });
    document.addEventListener("pointerdown", this.onPointer, { passive: true });
    document.addEventListener("focusin", this.onFocusIn);
    document.addEventListener("focusout", this.onFocusOut);

    this.reader = new GamepadReader((button, info) => this.onButton(button, info), {
      onConnect: (pad) => controls.setPad(pad),
      isActive: () => !document.hidden && !this.capturing,
    });

    this.observer = new MutationObserver(() => this.scheduleRestore());
    this.observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["open", "inert", "disabled"] });

    this.hints = document.createElement("div");
    this.hints.className = "input-hints";
    this.hints.setAttribute("aria-hidden", "true");
    // A popover can sit above modal dialogs, which live in the top layer.
    if ("popover" in this.hints) this.hints.popover = "manual";
    document.body.append(this.hints);
    this.unsubscribe = controls.subscribe(() => { this.renderHints(); this.hooks.onModeChange?.(); });
    this.renderHints();
  }

  // ---------- Input sources ----------
  onPointer(event) {
    if (event.type === "pointermove" && Math.abs(event.movementX) + Math.abs(event.movementY) < 3) return;
    if (event.pointerType === "mouse" || event.pointerType === "pen" || event.pointerType === "touch") this.setMode("mouse");
  }
  setMode(mode) {
    controls.setMode(mode);
    this.paintRing();
  }

  /** Remapping takes the next key before anything else sees it; during a gamepad capture a key aborts. */
  onCaptureKey(event) {
    if (!this.capturing || event.canaanSynthetic || event.repeat) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const { kind, done } = this.capturing;
    this.stopCapture();
    done(kind === "key" ? event.code : undefined);
  }
  onKeyDown(event) {
    if (event.canaanSynthetic || this.capturing) return;
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    if (["Shift", "Control", "Alt", "Meta", "CapsLock", "Tab"].includes(event.key)) { if (event.key === "Tab") this.setMode("keyboard"); return; }
    let action = actionForKey(controls.bindings, event.code);
    if (!action) return;
    this.setMode("keyboard");
    // The focused group already took this key (tabs, portraits, maps): moving again would skip one.
    if (event.defaultPrevented && action !== "cancel") {
      if (action === "confirm" && event.target instanceof Element && event.target !== document.body) this.noteActivation(event.target);
      return;
    }
    // Without a turn to end (menus, choices), Space presses the focused button as everywhere else.
    if (action === "endTurn" && event.code === "Space" && !this.endTurnButton()) action = "confirm";
    const target = event.target instanceof Element ? event.target : null;
    const typing = target?.matches(TEXT_INPUT);
    if (typing && event.code === "Space") return;
    if (typing && !["up", "down", "cancel", "confirm"].includes(action) && !this.leavesField(target, event.code)) return;
    if (typing && action === "cancel" && event.code !== "Escape") return; // Backspace deletes text
    if (event.repeat && !["up", "down", "left", "right"].includes(action)) return;

    // Native behaviour wins where it already does the right thing.
    if (event.code === "Escape" && action === "cancel") {
      if (document.querySelector("dialog[open]")) return;
      queueMicrotask(() => this.back());
      return;
    }
    if (action === "confirm" && (event.code === "Enter" || event.code === "Space") && target?.matches(NATIVE_ACTIVATION) && this.isNavigable(target)) {
      this.noteActivation(target);
      return;
    }
    if (["left", "right"].includes(action) && target?.matches('input[type="range"], select') && /^Arrow/.test(event.code)) return;

    event.preventDefault();
    this.run(action, { source: "keyboard" });
  }

  onButton(button, { repeat }) {
    this.setMode("gamepad");
    // The left stick reports as the directional pad; it keeps moving even if the pad is remapped.
    const action = actionForButton(controls.bindings, button) ?? DIRECTION_BUTTONS[button] ?? null;
    if (!action) return;
    if (repeat && !["up", "down", "left", "right"].includes(action)) return;
    this.run(action, { source: "gamepad" });
  }

  // ---------- Actions ----------
  run(action, { source }) {
    switch (action) {
      case "up": case "down": case "left": case "right":
        return this.move(action, source);
      case "confirm": return this.confirm();
      case "cancel": return this.cancel();
      case "details": return this.details();
      case "endTurn": return this.endTurn();
      case "prevZone": return this.zone(-1);
      case "nextZone": return this.zone(1);
      case "menu": return this.menu();
    }
  }

  scope() {
    return [...document.querySelectorAll("dialog[open]")].pop() ?? this.root;
  }

  /** Navigation stops in the current scope: units (objectives) and plain focusables. */
  candidates(scope = this.scope()) {
    const list = [];
    const units = new Set();
    for (const unit of scope.querySelectorAll(UNIT)) {
      if (unit.closest("[inert]")) continue;
      const primary = UNIT_PRIMARY.map((s) => unit.querySelector(s)).find((el) => el && visible(el));
      if (!primary) continue;
      units.add(unit);
      list.push({ el: primary, unit, rect: unit.getBoundingClientRect() });
      const second = unit.querySelector(UNIT_SECOND);
      if (second && visible(second)) list.push({ el: second, unit: null, inside: unit, rect: second.getBoundingClientRect() });
    }
    for (const el of scope.querySelectorAll(FOCUSABLE)) {
      if (el.closest(UNIT) && units.has(el.closest(UNIT))) continue;
      if (el.matches(SKIPPED) || !visible(el)) continue;
      list.push({ el, unit: null, rect: el.getBoundingClientRect() });
    }
    // Floating help outside the game root (the first-turn guide) belongs to the board.
    if (scope === this.root)
      for (const el of document.querySelectorAll(FLOATING)) if (visible(el)) list.push({ el, unit: null, rect: el.getBoundingClientRect() });
    // A scrolling frame around buttons (the maps) is not a stop: it would stand between them.
    return list.filter((c) => c.unit || c.el.matches(FOCUSABLE_CONTROL) || !list.some((o) => o !== c && c.el.contains(o.el)));
  }
  isNavigable(el) {
    return this.candidates().some((c) => c.el === el || c.unit?.contains(el));
  }
  /** Where the cursor may go from here: everything, minus the second actions of the other places. */
  around(here, list = this.candidates()) {
    return list.filter((c) => c !== here && (!c.inside || c.inside === here?.unit));
  }
  current(list = this.candidates()) {
    const active = document.activeElement;
    if (!active || active === document.body) return null;
    return list.find((c) => c.el === active) ?? list.find((c) => c.unit?.contains(active)) ?? null;
  }

  move(direction, source) {
    const list = this.candidates();
    const here = this.current(list);
    const el = document.activeElement;
    // Sliders and lists change value sideways, like with arrow keys.
    if (here && (direction === "left" || direction === "right") && el?.matches('input[type="range"], select')) {
      this.adjust(el, direction === "right" ? 1 : -1);
      return;
    }
    if (!here) {
      // A screen may focus its title: move from there rather than jumping elsewhere.
      const from = el && el !== document.body && this.scope().contains(el) ? el.getBoundingClientRect() : null;
      const next = from && pickInDirection(from, this.around(null, list), direction);
      if (next) this.focus(next);
      else if (!from || !this.scrollText(el, direction)) this.focusDefault(list);
      return;
    }
    if (scrollRoom(here.el, direction) && !here.unit) { this.scrollText(here.el, direction); return; }
    const next = pickInDirection(here.rect, this.around(here, list), direction);
    if (next) this.focus(next);
    else if (!this.scrollText(here.el, direction) && source === "gamepad") this.bump(here);
  }
  /** Nothing further to press that way: read on. Scrolls the text around the cursor (sheet, rules, journal, page). */
  scrollText(el, direction) {
    if (direction !== "up" && direction !== "down") return false;
    const scope = this.scope();
    const around = [];
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) around.push(p);
    const inside = scope === this.root ? [document.scrollingElement] : [...scope.querySelectorAll("*")];
    const box = [...around, ...inside].find((p) => p && scrollRoom(p, direction));
    if (!box) return false;
    const step = Math.max(60, box.clientHeight * 0.3) * (direction === "down" ? 1 : -1);
    box.scrollBy({ top: step, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    return true;
  }
  adjust(el, step) {
    if (el.matches("select")) {
      const index = Math.max(0, Math.min(el.options.length - 1, el.selectedIndex + step));
      if (index === el.selectedIndex) return;
      el.selectedIndex = index;
    } else {
      const span = Number(el.max || 100) - Number(el.min || 0);
      el.value = String(Number(el.value) + step * Math.max(Number(el.step) || 1, span / 20));
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }

  confirm() {
    const list = this.candidates();
    const here = this.current(list);
    if (!here) { this.focusDefault(list); return; }
    const el = here.el;
    if (el.matches(TEXT_INPUT)) { el.focus(); return; }
    if (el.matches("select")) { this.adjust(el, el.selectedIndex >= el.options.length - 1 ? -el.selectedIndex : 1); return; }
    this.noteActivation(el);
    // Components that listen for Enter (global powers) get it first, then a click.
    const enter = new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true });
    enter.canaanSynthetic = true;
    el.dispatchEvent(enter);
    if (!enter.defaultPrevented) el.click();
  }

  /** Remembers what was pressed, to place the cursor once the screen has redrawn. */
  noteActivation(el) {
    const handCard = el.closest(".hand-card");
    const target = el.matches(".objective-target");
    this.lastRect = el.getBoundingClientRect();
    this.afterSettle = () => {
      if (handCard && this.root.querySelector(".hand-card.is-selected")) {
        // A member is chosen: go to the first objective it can join.
        const goal = this.candidates().find((c) => c.el.matches(".objective-target:not(:disabled)"));
        if (goal) { this.focus(goal); return true; }
      }
      if (target) {
        // The member is placed: pick the next one in the hand.
        const hand = this.candidates().filter((c) => c.el.closest(".hand-slot") && c.el.matches(".hand-card"));
        const card = nearestTo(this.handAnchor ?? { x: 0, y: innerHeight }, hand);
        if (card) { this.focus(card); return true; }
      }
      return false;
    };
    if (handCard) {
      const r = handCard.getBoundingClientRect();
      this.handAnchor = { x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 };
    }
    requestAnimationFrame(() => requestAnimationFrame(() => this.settle()));
  }
  settle() {
    const after = this.afterSettle;
    this.afterSettle = null;
    if (after && controls.mode !== "mouse" && after()) return;
    this.restore();
  }

  cancel() {
    const dialog = [...document.querySelectorAll("dialog[open]")].pop();
    if (dialog) {
      const cancel = new Event("cancel", { cancelable: true });
      dialog.dispatchEvent(cancel);
      if (!cancel.defaultPrevented && dialog.open) dialog.close();
      return;
    }
    // Same path as the Escape key for the game: deselect, stop a drag, hide previews.
    const escape = new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true });
    escape.canaanSynthetic = true;
    const selected = this.root.querySelector(".hand-card.is-selected");
    (document.activeElement ?? document).dispatchEvent(escape);
    if (selected) {
      // Back to the member that was chosen.
      requestAnimationFrame(() => {
        const card = selected.id && document.getElementById(selected.id);
        if (card && visible(card)) this.focus({ el: card, unit: null });
        else this.restore();
      });
      return;
    }
    if (this.hooks.cancel?.()) {
      requestAnimationFrame(() => this.restore());
      return;
    }
    this.back();
  }
  /** Menus: Cancel presses the visible "back" button. The board never leaves on its own. */
  back() {
    if (!this.root.classList.contains("screen-menu")) return;
    const back = [...this.root.querySelectorAll(BACK)].find(visible)
      ?? [...this.root.querySelectorAll("button")].find((b) => visible(b) && /^←/.test(b.textContent.trim()));
    back?.click();
  }

  details() {
    const here = this.current();
    if (!here) return;
    if (this.hooks.details?.(here.unit ?? here.el)) return;
    // Generic fallback: an info button inside the same unit.
    (here.unit ?? here.el.parentElement)?.querySelector(".v2-objective-info, .objective-name-details")?.click();
  }

  zone(step) {
    if (document.querySelector("dialog[open]")) return;
    const zones = ZONES.map((s) => this.root.querySelector(s)).filter(Boolean);
    if (!zones.length) return;
    const all = this.candidates();
    const here = this.current(all);
    const list = this.around(null, all);
    const index = here ? zones.findIndex((z) => z.contains(here.el)) : -1;
    for (let i = 1; i <= zones.length; i++) {
      const zone = zones[(index + step * i + zones.length * 4) % zones.length];
      const inside = list.filter((c) => zone.contains(c.el));
      if (!inside.length) continue;
      const remembered = this.lastZone.get(zone.className) && inside.find((c) => this.keyOf(c.el) === this.lastZone.get(zone.className));
      // Board: an objective the selected member can join. A jump never lands on a button
      // with lasting effect (end of turn, back to menu): one more press would trigger it.
      const goal = zone.matches(".board-slot") && this.root.querySelector(".hand-card.is-selected")
        ? inside.find((c) => c.el.matches(".objective-target:not(:disabled)"))
        : null;
      const safe = inside.filter((c) => !c.el.matches(RISKY));
      this.focus(goal ?? remembered ?? safe[0] ?? inside[0]);
      return;
    }
  }

  /** The big "Fin du tour" button, when it is on screen and nothing else is asked. */
  endTurnButton() {
    if (document.querySelector("dialog[open]")) return null;
    return this.root.querySelector(".end-turn");
  }
  endTurn() {
    const button = this.endTurnButton();
    if (button && visible(button)) button.click();
  }
  /** In a text field, an arrow at the end of the text goes on to the next button. */
  leavesField(field, code) {
    const at = field.selectionStart;
    if (at === null || at !== field.selectionEnd) return false;
    return (code === "ArrowLeft" && at === 0) || (code === "ArrowRight" && at === field.value.length);
  }

  menu() {
    const open = document.querySelector("dialog[open]");
    if (open?.querySelector(".controls-panel, .volume-control, .game-menu, .settings-sheet")) { this.cancel(); return; }
    const settings = [...this.root.querySelectorAll("[data-settings]")].find(visible);
    settings?.click();
  }

  // ---------- Focus and cursor ----------
  focus(candidate) {
    const el = candidate.el;
    el.focus({ preventScroll: true });
    const r = (candidate.unit ?? el).getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth)
      (candidate.unit ?? el).scrollIntoView({ block: "nearest", inline: "nearest" });
    this.lastRect = r;
    this.lastKey = this.keyOf(el);
    this.focusedScreen = this.screenKey();
    const zone = ZONES.map((s) => el.closest(s)).find(Boolean);
    if (zone && !el.matches(RISKY)) this.lastZone.set(zone.className, this.lastKey);
    this.paintRing();
  }
  bump(candidate) {
    const el = candidate.unit ?? candidate.el;
    el.animate?.([{ transform: "translateX(0)" }, { transform: "translateX(3px)" }, { transform: "translateX(0)" }], { duration: 120 });
  }
  focusDefault(list = this.candidates()) {
    list = this.around(null, list);
    if (!list.length) return;
    const scope = this.scope();
    const preferred =
      // The first-turn guide waiting for "Suivant" comes first.
      (scope === this.root && list.find((c) => c.el.matches(".tutorial-next"))) ||
      (scope === this.root && this.root.querySelector(".hand-card.is-selected") && list.find((c) => c.el.matches(".objective-target:not(:disabled)"))) ||
      list.find((c) => c.el.closest(".hand-slot") && c.el.matches(".hand-card:not(.power-card)")) ||
      list.find((c) => c.el.closest(".hand-slot") && c.el.matches(".hand-card")) ||
      list.find((c) => c.el.matches("[autofocus], .menu-actions > button, .primary-button")) ||
      list[0];
    this.focus(preferred);
  }
  /** Identifies the screen shown (menu, caravan choice, board…) across redraws. */
  screenKey() {
    const scope = this.scope();
    if (scope !== this.root) return "dialog";
    return this.root.className + "|" + (this.root.firstElementChild?.className ?? "");
  }
  keyOf(el) {
    const unit = el.closest(UNIT);
    if (unit?.id) return "unit:" + unit.id;
    if (el.dataset?.cardId) return "card:" + el.dataset.cardId;
    if (el.id) return "id:" + el.id;
    const data = [...el.attributes].find((a) => a.name.startsWith("data-") && a.name !== "data-card-id");
    if (data) return data.name + "=" + data.value;
    return el.tagName + ":" + el.className + ":" + (el.textContent ?? "").trim().slice(0, 40);
  }

  scheduleRestore() {
    if (this.restoreFrame) return;
    this.restoreFrame = requestAnimationFrame(() => {
      this.restoreFrame = 0;
      if (this.afterSettle) return;
      this.restore();
    });
  }
  /** After a redraw the focused button may be gone: find it again, or its neighbour. */
  restore() {
    this.paintRing();
    this.renderHints();
    if (controls.mode === "mouse" || this.capturing) return;
    const active = document.activeElement;
    const list = this.candidates();
    const floating = this.scope() === this.root && active?.closest?.(".tutorial-bubble");
    if (active && active !== document.body && active.isConnected && (this.scope().contains(active) || floating)) {
      if (!this.ring) this.paintRing();
      return;
    }
    // The board is locked while a move plays out: wait for it rather than parking the
    // cursor on the header (one more press there would leave the game).
    if (this.scope() === this.root && this.root.querySelector(".board-slot[inert], .hand-slot[inert]")) return;
    if (!list.length) {
      // The new screen may not be laid out yet: look again shortly.
      if ((this.retries = (this.retries ?? 0) + 1) <= 3) setTimeout(() => this.scheduleRestore(), 200);
      return;
    }
    this.retries = 0;
    const same = this.lastKey && list.find((c) => this.keyOf(c.el) === this.lastKey);
    if (same) { this.focus(same); return; }
    // Another screen: start from its main action, not from where the last one was pressed.
    if (this.screenKey() !== this.focusedScreen) { this.focusDefault(list); return; }
    if (this.lastRect) {
      const near = nearestTo({ x: (this.lastRect.left + this.lastRect.right) / 2, y: (this.lastRect.top + this.lastRect.bottom) / 2 }, this.around(null, list));
      if (near) { this.focus(near); return; }
    }
    this.focusDefault(list);
  }

  onFocusIn() { this.paintRing(); }
  onFocusOut() { requestAnimationFrame(() => this.paintRing()); }
  /** The cursor frame sits on the unit (whole objective) or on the focused button. */
  paintRing() {
    const active = document.activeElement;
    const target = controls.mode === "mouse" || !active || active === document.body ? null : active.matches(UNIT_SECOND) ? active : active.closest(UNIT) ?? active;
    if (this.ring === target) return;
    this.ring?.classList.remove("nav-focus");
    this.ring = target;
    target?.classList.add("nav-focus");
  }

  // ---------- Help bar ----------
  renderHints() {
    const mode = controls.mode;
    // The board has its own footer line (V2App), so the floating bar stays for menus and dialogs.
    const hidden = mode === "mouse" || (!document.querySelector("dialog[open]") && Boolean(this.root.querySelector(".game-footer")));
    if (this.hints.hidden !== hidden) this.hints.hidden = hidden;
    if (hidden) {
      if (this.hints.matches?.(":popover-open")) this.hints.hidePopover();
      this.hintsAbove = undefined;
      return;
    }
    const dialog = [...document.querySelectorAll("dialog[open]")].pop() ?? null;
    if (this.hints.popover && (this.hintsAbove !== dialog || !this.hints.matches(":popover-open"))) {
      try {
        if (this.hints.matches(":popover-open")) this.hints.hidePopover();
        this.hints.showPopover();
      } catch { /* not supported: the bar stays in the page */ }
      this.hintsAbove = dialog;
    }
    const text = controls.text("{move} se déplacer · {confirm} valider · {cancel} retour · {menu} paramètres");
    if (this.hints.textContent !== text) this.hints.textContent = text;
    this.placeHints();
  }
  /** Bottom centre unless it would cover a button; then the top, then the bottom-left corner. */
  placeHints() {
    const rects = this.candidates().map((c) => c.rect);
    const covers = (bar) => rects.some((r) => r.left < bar.right && r.right > bar.left && r.top < bar.bottom && r.bottom > bar.top);
    for (const place of ["bottom", "top", "corner"]) {
      this.hints.dataset.place = place;
      if (!covers(this.hints.getBoundingClientRect())) return;
    }
    this.hints.dataset.place = "bottom";
  }

  // ---------- Remapping ----------
  /** Waits for the next key (kind "key") or gamepad button (kind "pad"). */
  capture(kind, done) {
    this.stopCapture();
    if (kind === "pad") {
      this.capturing = { kind, done };
      this.releasePad = this.reader.captureNext((button, pad) => { this.capturing = null; this.releasePad = null; controls.setPad(pad); done(button); });
    } else this.capturing = { kind, done };
  }
  stopCapture() {
    this.releasePad?.();
    this.releasePad = null;
    this.capturing = null;
  }

  destroy() {
    document.removeEventListener("keydown", this.onKeyDown);
    removeEventListener("keydown", this.onCaptureKey, true);
    this.stopCapture();
    document.removeEventListener("pointermove", this.onPointer);
    document.removeEventListener("pointerdown", this.onPointer);
    document.removeEventListener("focusin", this.onFocusIn);
    document.removeEventListener("focusout", this.onFocusOut);
    this.reader.destroy();
    this.observer.disconnect();
    this.unsubscribe();
    this.hints.remove();
  }
}
