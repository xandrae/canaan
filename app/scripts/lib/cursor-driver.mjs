// Drives the game's own focus cursor with real key presses, or with a simulated gamepad.
// It plans the way with the rules of the cursor (InputController), then only presses buttons:
// what it cannot reach, a player without a mouse cannot reach either.
const KEYS = { up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight", confirm: "Enter", cancel: "Backspace", endTurn: "Space", details: "KeyI", nextZone: "PageDown", menu: "KeyP" };
const PAD = { up: 12, down: 13, left: 14, right: 15, confirm: 0, cancel: 1, endTurn: 2, details: 3, nextZone: 5, menu: 9 };

/** Runs in the page: the next direction towards a button, by the shortest way over the visible stops. */
async function nextStep(selector) {
  const { InputController } = await import("/src/ui/input/InputController.js");
  const { pickInDirection } = await import("/src/ui/input/spatial.js");
  if (!window.checkInput) {
    // The controller is private to the app: catch it at its next redraw.
    const paint = InputController.prototype.paintRing;
    InputController.prototype.paintRing = function () { window.checkInput = this; return paint.call(this); };
    document.dispatchEvent(new Event("focusin"));
  }
  const goal = [...document.querySelectorAll(selector)].find((el) => el.checkVisibility());
  if (!goal) return { missing: true };
  const list = window.checkInput.candidates(), here = window.checkInput.current(list);
  const isGoal = (c) => c.el === goal;
  if (!list.some(isGoal)) return { unreachable: true };
  if (!here) return { step: "down" };
  if (isGoal(here)) return { there: true };
  const seen = new Set([here]), queue = [[here, null]];
  // On the portraits and the difficulty tabs, a sideways arrow also chooses: leave them up or down.
  const chooses = "[data-hero-choice], [data-difficulty]";
  for (const [c, first] of queue) for (const step of c.el.matches(chooses) && !goal.matches(chooses) ? ["up", "down"] : ["left", "right", "up", "down"]) {
    const next = pickInDirection(c.rect, window.checkInput.around(c, list), step);
    if (!next || seen.has(next)) continue;
    if (isGoal(next)) return { step: first ?? step };
    seen.add(next);
    queue.push([next, first ?? step]);
  }
  return { isolated: true };
}

export function createCursor(page, kind) {
  const frames = (n = 2) => page.evaluate(async (n) => { for (let i = 0; i < n; i++) await new Promise(requestAnimationFrame); }, n);
  const ready = kind === "gamepad" ? page.addInitScript(() => {
    const pad = { id: "DualSense Wireless Controller (simulée)", index: 0, connected: true, mapping: "standard", axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
    window.checkPad = pad;
    navigator.getGamepads = () => [pad, null, null, null];
  }) : Promise.resolve();
  async function press(action) {
    if (kind === "gamepad") {
      await page.evaluate((b) => { checkPad.buttons[b] = { pressed: true, value: 1 }; }, PAD[action]);
      await frames(3);
      await page.evaluate((b) => { checkPad.buttons[b] = { pressed: false, value: 0 }; }, PAD[action]);
    } else await page.keyboard.press(KEYS[action]);
    await frames(3);
  }
  async function activate(selector) {
    await page.locator(selector).first().waitFor();
    let zones = 0, isolated = 0;
    for (let i = 0; i < 80; i++) {
      const way = await page.evaluate(nextStep, selector);
      if (way.there) return press("confirm");
      if (way.unreachable && i > 8) throw new Error("Le curseur ne connaît pas " + selector);
      if (way.missing || way.unreachable) { await frames(4); continue; }
      if (way.isolated) {
        if (++isolated < 4) { await frames(4); continue; }
        if (++zones > 6) throw new Error("Aucun chemin du curseur vers " + selector);
        await press("nextZone");
        continue;
      }
      await press(way.step);
    }
    throw new Error("Trop de pas du curseur vers " + selector);
  }
  /** After each screen the cursor must sit on something visible. */
  async function check() {
    const kept = () => {
      const el = document.activeElement;
      return el && el !== document.body && el.checkVisibility() && !el.closest("[inert]");
    };
    try { await page.waitForFunction(kept, null, { timeout: 1500 }); return []; }
    catch { return ["curseur perdu sur « " + await page.evaluate(() => ([...document.querySelectorAll("dialog[open]")].pop() ?? document.querySelector("#app")).querySelector("h1,h2")?.textContent) + " »"]; }
  }
  return { ready, press, activate, check };
}
