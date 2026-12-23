// Player controls: named actions bound to keyboard keys (KeyboardEvent.code, so a
// physical layout works on AZERTY and QWERTY alike) and gamepad buttons (standard mapping).
// Pure module: no DOM access, so it can be tested with node --test.

export const CONTROLS_KEY = "canaan.controls.v1";

/** Order matters: it is the order of the Controls panel. */
export const ACTIONS = Object.freeze([
  { id: "up", label: "Haut", group: "Se déplacer" },
  { id: "down", label: "Bas", group: "Se déplacer" },
  { id: "left", label: "Gauche", group: "Se déplacer" },
  { id: "right", label: "Droite", group: "Se déplacer" },
  { id: "confirm", label: "Valider", group: "Agir" },
  { id: "cancel", label: "Annuler / retour", group: "Agir" },
  { id: "details", label: "Détails", group: "Agir" },
  { id: "endTurn", label: "Fin du tour", group: "Agir" },
  { id: "prevZone", label: "Zone précédente", group: "Zones" },
  { id: "nextZone", label: "Zone suivante", group: "Zones" },
  { id: "menu", label: "Menu", group: "Zones" },
]);
export const ACTION_IDS = ACTIONS.map((a) => a.id);
export const SLOTS = Object.freeze(["key1", "key2", "pad"]);

/** Standard-mapping indexes (PlayStation names in labels.js). */
export const PAD = Object.freeze({ cross: 0, circle: 1, square: 2, triangle: 3, l1: 4, r1: 5, l2: 6, r2: 7, create: 8, options: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15 });

export const DEFAULT_BINDINGS = Object.freeze({
  up: { key1: "ArrowUp", key2: "KeyW", pad: PAD.up },
  down: { key1: "ArrowDown", key2: "KeyS", pad: PAD.down },
  left: { key1: "ArrowLeft", key2: "KeyA", pad: PAD.left },
  right: { key1: "ArrowRight", key2: "KeyD", pad: PAD.right },
  // Space ends the turn, like the big button; Enter validates.
  confirm: { key1: "Enter", key2: null, pad: PAD.cross },
  cancel: { key1: "Backspace", key2: "Escape", pad: PAD.circle },
  details: { key1: "KeyI", key2: "KeyF", pad: PAD.triangle },
  endTurn: { key1: "Space", key2: null, pad: PAD.square },
  prevZone: { key1: "PageUp", key2: "KeyQ", pad: PAD.l1 },
  nextZone: { key1: "PageDown", key2: "KeyE", pad: PAD.r1 },
  menu: { key1: "KeyP", key2: null, pad: PAD.options },
});

/** Keys the game already gives a meaning: digits target objectives, Tab moves the browser focus. */
export const RESERVED_CODES = Object.freeze(["Tab", "Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "F5", "F11", "F12", "MetaLeft", "MetaRight"]);

export function defaultBindings() {
  return Object.fromEntries(ACTION_IDS.map((id) => [id, { ...DEFAULT_BINDINGS[id] }]));
}

const validCode = (code) => typeof code === "string" && /^[A-Za-z][A-Za-z0-9]{1,24}$/.test(code) && !RESERVED_CODES.includes(code);
const validButton = (button) => Number.isInteger(button) && button >= 0 && button < 32;

/** Repairs anything stored by an older or edited profile; unknown values fall back to defaults. */
export function normalizeBindings(raw) {
  const result = defaultBindings();
  if (!raw || typeof raw !== "object") return result;
  // Profiles saved before "Fin du tour" had Space on Valider: it now goes to the new action.
  if (!raw.endTurn && raw.confirm?.key2 === "Space") raw = { ...raw, confirm: { ...raw.confirm, key2: null } };
  for (const id of ACTION_IDS) {
    const entry = raw[id];
    if (!entry || typeof entry !== "object") continue;
    for (const slot of ["key1", "key2"])
      if (slot in entry) result[id][slot] = entry[slot] === null ? null : validCode(entry[slot]) ? entry[slot] : result[id][slot];
    if ("pad" in entry) result[id].pad = entry.pad === null ? null : validButton(entry.pad) ? entry.pad : result[id].pad;
  }
  return dedupe(result);
}

/** A key or button drives a single action: the first one in panel order keeps it. */
function dedupe(bindings) {
  const seenKeys = new Set(), seenPads = new Set();
  for (const id of ACTION_IDS) {
    for (const slot of ["key1", "key2"]) {
      const code = bindings[id][slot];
      if (code === null) continue;
      if (seenKeys.has(code)) bindings[id][slot] = null;
      else seenKeys.add(code);
    }
    const pad = bindings[id].pad;
    if (pad === null) continue;
    if (seenPads.has(pad)) bindings[id].pad = null;
    else seenPads.add(pad);
  }
  return bindings;
}

/**
 * Binds `value` to `action`/`slot`. The same key or button is removed from any
 * other place, and the result says where it was taken from, for a notice.
 */
export function assignBinding(bindings, action, slot, value) {
  if (!ACTION_IDS.includes(action) || !SLOTS.includes(slot)) throw new Error("Commande inconnue");
  const pad = slot === "pad";
  if (value !== null && (pad ? !validButton(value) : !validCode(value))) return { bindings, error: "Cette touche est réservée par le jeu ou le navigateur." };
  const next = Object.fromEntries(ACTION_IDS.map((id) => [id, { ...bindings[id] }]));
  let movedFrom = null;
  if (value !== null)
    for (const id of ACTION_IDS)
      for (const s of pad ? ["pad"] : ["key1", "key2"])
        if (next[id][s] === value && !(id === action && s === slot)) {
          next[id][s] = null;
          movedFrom = ACTIONS.find((a) => a.id === id).label;
        }
  next[action][slot] = value;
  return { bindings: next, movedFrom: movedFrom && movedFrom !== ACTIONS.find((a) => a.id === action).label ? movedFrom : null };
}

export function actionForKey(bindings, code) {
  return ACTION_IDS.find((id) => bindings[id].key1 === code || bindings[id].key2 === code) ?? null;
}
export function actionForButton(bindings, button) {
  return ACTION_IDS.find((id) => bindings[id].pad === button) ?? null;
}

export function loadBindings(storage = globalThis.localStorage) {
  try {
    return normalizeBindings(JSON.parse(storage?.getItem(CONTROLS_KEY) ?? "null")?.bindings);
  } catch {
    return defaultBindings();
  }
}
export function saveBindings(bindings, storage = globalThis.localStorage) {
  try {
    storage?.setItem(CONTROLS_KEY, JSON.stringify({ version: 1, bindings }));
    return true;
  } catch {
    return false; // Private browsing must not prevent play.
  }
}
