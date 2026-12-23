import { cardLabel, namedText, equipmentLabel } from "./names.js";
import { tokenMarkup } from "./TokenFace.js";
import { html, escapeHtml as esc } from "../dom.js";
import { findCard } from "../../domain/v2/zones.js";
import { labels, talentLabels } from "./presenters.js";
import { illustrationUrl } from "../../infrastructure/illustrations.js";

// The id fallback also renders decisions created before explicit card metadata existed.
export const choiceCard = (state, option) =>
  option.cardPreview ?? findCard(state, option.cardId ?? option.id)?.card;
export const hasCardChoices = (state, decision) =>
  decision.options.some((o) => choiceCard(state, o));

const reducedMotion = () => globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
// A choice asked again and again (one heal at a time) is dealt once, then simply stays on the table.
let lastDealt = "";
const stem = (title = "") => title.split(" · ")[0];
/** A heal is given in one click: the choice is repeated for each point of care. */
const isQuick = (option) => option.actionLabel === "Soigner +1 PV";
// A card taken by hand has already flown to its pile: the board does not fly it a second time.
let lastTaken = -Infinity;
export const tookRecently = () => performance.now() - lastTaken < 2500;

/** What choosing this card does, in the words of its button. */
function actionText(state, option, card) {
  const action = state.campaign && option.actionLabel ? option.actionLabel : option.equipment
    ? "Recevoir +" + option.equipment.amount + " " + labels[option.equipment.domain]
    : (option.actionLabel ??
      (option.label?.startsWith("Placer ") ? "Placer au-dessus de la pioche" : "Choisir cette carte"));
  const replacement = !state.campaign && option.equipment && card.equipment
    ? "Remplace +" + card.equipment.amount + " " + labels[card.equipment.domain]
    : "";
  return { action, replacement };
}

/** Where the chosen card goes on the table, so it can be seen flying there. */
function destination(option, card, action) {
  if (/pioche/i.test(action)) return ".pile-deck";
  if (option.cardPreview && card.type === "minion") return ".pile-discard";
  return null;
}

/**
 * A choice between cards, laid out like a hand dealt on the table: every card at once,
 * fanned out, no pages. A first click lifts a card and reads it; the button (or a second
 * click on the lifted card) takes it, and it flies to where it goes.
 */
export function CardChoices(state, decision, onChoose) {
  const cards = decision.options.filter((o) => choiceCard(state, o));
  const actions = decision.options.filter((o) => !choiceCard(state, o));
  const equipment = cards.every((o) => o.equipment),
    recruitment = !equipment && cards.some((o) => o.cardPreview?.type === "minion");
  const el = html(
    '<section class="equipment-choice card-choice card-draft"><h2>' +
      esc(namedText(decision.title, state.region.id)) +
      "</h2>" +
      (recruitment
        ? "<p>La recrue rejoint la défausse.</p>"
        : equipment
          ? "<p>Équipez un membre du groupe qui a réussi l’objectif.</p>"
          : "") +
      '<div class="reward-member-grid draft-fan" style="--n:' + cards.length + '"></div>' +
      '<div class="draft-confirm"><p class="draft-detail" aria-live="polite"><b></b><span></span></p>' +
      '<div class="card-choice-actions"><button type="button" class="primary-button draft-take"></button></div></div></section>',
  );
  if (equipment && cards.length) {
    const domain = cards[0].equipment.domain;
    const image = html(`<figure class="equipment-offer-art"><img src="${illustrationUrl('item-equipment-' + domain)}" alt="${esc(equipmentLabel(cards[0].equipment))}" width="100" height="100"><figcaption>${esc(equipmentLabel(cards[0].equipment))}</figcaption></figure>`);
    el.querySelector(".reward-member-grid").before(image);
  }
  for (const option of actions) {
    const b = html(
      '<button class="secondary-button" data-option="' + esc(option.id) + '">' + esc(option.label ?? option.id) + "</button>",
    );
    b.onclick = () => onChoose(option.id);
    el.querySelector(".card-choice-actions").append(b);
  }

  const fan = el.querySelector(".draft-fan");
  const take = el.querySelector(".draft-take");
  const detailName = el.querySelector(".draft-detail b");
  const detailText = el.querySelector(".draft-detail span");
  const dealt = stem(decision.title);
  if (dealt && dealt === lastDealt) el.classList.add("is-redealt");
  lastDealt = dealt;
  let picked = null,
    clicked = null,
    taken = false;
  const entries = cards.map((option, i) => {
    const card = choiceCard(state, option),
      power = card.type === "power";
    const { action, replacement } = actionText(state, option, card);
    const button = html(
      '<button type="button" class="hand-card bronze-token reward-member-card ' + (power ? "power-card" : "") +
        '" data-reward-card="' + esc(card.id) + '" style="--i:' + i + '" aria-label="' +
        esc(namedText(option.label, state.region.id) ?? cardLabel(card)) + " · " + esc(action) + '">' +
        tokenMarkup(state, card) +
        "</button>",
    );
    if (card.talent) button.title = talentLabels[card.talent] ?? card.talent;
    const name = cardLabel(card);
    const text = [namedText(option.label, state.region.id), card.talent ? talentLabels[card.talent] : "", replacement]
      .filter((t) => t && t !== cardLabel(card)).join(" · ");
    const entry = { option, card, button, action, name, text };
    button.addEventListener("click", (e) => {
      // Pressing a button focuses it, which already lifts the card: with a pointer, only a
      // card clicked once before is taken. Enter and the gamepad (detail 0) take the lifted one.
      const sure = isQuick(option) || (e.detail ? clicked === entry : picked === entry);
      clicked = entry;
      pick(entry);
      if (sure) choose();
    });
    button.addEventListener("focus", () => pick(entry));
    button.addEventListener("pointerenter", () => read(entry));
    button.addEventListener("pointerleave", () => picked && read(picked));
    fan.append(button);
    return entry;
  });

  function read(entry) {
    detailName.textContent = entry.name;
    detailText.textContent = entry.text;
  }
  function pick(entry) {
    if (taken || picked === entry) return;
    picked?.button.classList.remove("is-picked");
    picked = entry;
    entry.button.classList.add("is-picked");
    entry.button.setAttribute("aria-pressed", "true");
    for (const other of entries) if (other !== entry) other.button.setAttribute("aria-pressed", "false");
    take.textContent = entry.action + " →";
    read(entry);
  }
  function choose() {
    if (taken || !picked) return;
    taken = true;
    lastTaken = performance.now();
    const entry = picked;
    take.disabled = true;
    if (!isQuick(entry.option)) el.classList.add("is-taken");
    const target = destination(entry.option, entry.card, entry.action);
    const done = () => onChoose(entry.option.id);
    if (reducedMotion() || !entry.button.animate) return done();
    // The chosen card leaves the fan toward its pile; the others fall back.
    const from = entry.button.getBoundingClientRect();
    const to = target && document.querySelector(target)?.getBoundingClientRect();
    const end = to && to.width
      ? { translate: Math.round(to.left + to.width / 2 - (from.left + from.width / 2)) + "px " + Math.round(to.top + to.height / 2 - (from.top + from.height / 2)) + "px", scale: String(Math.max(0.2, 70 / from.width)), opacity: 0.85 }
      : isQuick(entry.option)
        ? { translate: "0 -40px", scale: "1.16", opacity: 1, filter: "drop-shadow(0 0 18px #7fd07a)" }
        : { translate: "0 -90px", scale: "1.2", opacity: 0 };
    const flight = entry.button.animate(
      [{ translate: "0 -32px", scale: "1.1", opacity: 1 }, end],
      { duration: isQuick(entry.option) ? 260 : 460, easing: "cubic-bezier(.5,0,.75,.3)", fill: "forwards" },
    );
    let finished = false;
    const finish = () => { if (finished) return; finished = true; done(); };
    flight.finished.then(finish, finish);
    setTimeout(finish, 900);
  }
  take.onclick = choose;
  // Going through the fan without a finger: the mouse wheel, the arrows on either side,
  // the keyboard arrows and the gamepad move the focus (InputController), which lifts the card.
  const step = (delta) => {
    if (taken || !entries.length) return;
    const next = entries[(entries.indexOf(picked) + delta + entries.length) % entries.length];
    pick(next);
    next.button.focus({ preventScroll: true });
  };
  if (entries.length > 1) {
    const prev = html('<button type="button" class="draft-step draft-prev" aria-label="Carte précédente">‹</button>');
    const next = html('<button type="button" class="draft-step draft-next" aria-label="Carte suivante">›</button>');
    prev.onclick = () => step(-1);
    next.onclick = () => step(1);
    const row = html('<div class="draft-row"></div>');
    fan.before(row);
    row.append(prev, fan, next);
    el.querySelector(".draft-detail").after(html('<p class="draft-hint">Molette, flèches ‹ › ou clic pour parcourir ; second clic ou bouton pour prendre.</p>'));
    let lastWheel = 0;
    row.addEventListener("wheel", (e) => {
      const delta = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (!delta) return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheel < 160) return;
      lastWheel = now;
      step(delta > 0 ? 1 : -1);
    }, { passive: false });
  }
  if (entries.length) {
    pick(entries[0]);
    entries[0].button.dataset.firstFocus = "";
  }
  else take.remove();
  return el;
}
