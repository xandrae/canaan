// Human names for keys and gamepad buttons, and help sentences built from the
// player's current bindings. Every help text that names a control should come from
// here, so remapped keys and the tutorial stay in step. Pure: no DOM access.

const NAMED_KEYS = {
  ArrowUp: "↑", ArrowDown: "↓", ArrowLeft: "←", ArrowRight: "→",
  Enter: "Entrée", NumpadEnter: "Entrée (pavé)", Space: "Espace", Backspace: "Retour arrière",
  Escape: "Échap", Tab: "Tab", PageUp: "Page préc.", PageDown: "Page suiv.", Home: "Début", End: "Fin",
  Insert: "Inser", Delete: "Suppr", ShiftLeft: "Maj", ShiftRight: "Maj droite",
  ControlLeft: "Ctrl", ControlRight: "Ctrl droite", AltLeft: "Alt", AltRight: "Alt Gr",
  CapsLock: "Verr. maj", ContextMenu: "Menu", Backquote: "²", Minus: ")", Equal: "=",
  BracketLeft: "^", BracketRight: "$", Semicolon: "M", Quote: "ù", Backslash: "*",
  Comma: ";", Period: ":", Slash: "!", IntlBackslash: "<",
};

/** Name of a physical key. `layout` is the browser's keyboard layout map when available. */
export function keyLabel(code, layout = null) {
  if (!code) return "—";
  // Character keys follow the player's layout (KeyQ reads "A" on AZERTY).
  if (/^(Key[A-Z]|Digit\d|Backquote|Minus|Equal|BracketLeft|BracketRight|Semicolon|Quote|Backslash|Comma|Period|Slash|IntlBackslash)$/.test(code)) {
    const character = layout?.get?.(code);
    if (character && character.trim()) return character.toUpperCase();
  }
  if (NAMED_KEYS[code]) return NAMED_KEYS[code];
  if (/^Key[A-Z]$/.test(code)) return code.slice(3);
  if (/^Digit\d$/.test(code)) return code.slice(5);
  if (/^Numpad\d$/.test(code)) return code.slice(6) + " (pavé)";
  if (/^F\d{1,2}$/.test(code)) return code;
  return code;
}

const PLAYSTATION = ["✕", "○", "□", "△", "L1", "R1", "L2", "R2", "Create", "Options", "L3", "R3", "↑", "↓", "←", "→", "PS", "Pavé tactile"];
const XBOX = ["A", "B", "X", "Y", "LB", "RB", "LT", "RT", "Affichage", "Menu", "LS", "RS", "↑", "↓", "←", "→", "Xbox"];
const GENERIC = ["Bas", "Droite", "Gauche", "Haut", "L1", "R1", "L2", "R2", "Select", "Start", "L3", "R3", "↑", "↓", "←", "→", "Accueil"];

/** "playstation" | "xbox" | "generic", from Gamepad.id. */
export function padFamily(id = "") {
  if (/054c|dualsense|dualshock|playstation|wireless controller/i.test(id)) return "playstation";
  if (/xbox|xinput|045e/i.test(id)) return "xbox";
  return id ? "generic" : "playstation";
}
export function buttonLabel(index, family = "playstation") {
  if (index === null || index === undefined) return "—";
  const names = family === "xbox" ? XBOX : family === "generic" ? GENERIC : PLAYSTATION;
  return names[index] ?? "Bouton " + (index + 1);
}

/** Label of one action for the current input: both keyboard keys, or the gamepad button. */
export function actionLabel(bindings, action, { mode = "keyboard", layout = null, family = "playstation" } = {}) {
  const b = bindings[action];
  if (!b) return "—";
  if (mode === "gamepad") return buttonLabel(b.pad, family);
  const keys = [b.key1, b.key2].filter(Boolean).map((code) => keyLabel(code, layout));
  return keys.length ? keys.join(" / ") : "—";
}

/** The four directions as one short label ("↑↓←→ / ZQSD", "croix ou stick"). */
export function moveLabel(bindings, { mode = "keyboard", layout = null, family = "playstation" } = {}) {
  if (mode === "gamepad") {
    const dpad = ["up", "down", "left", "right"].every((a, i) => bindings[a].pad === 12 + i);
    return dpad ? "Croix ou stick gauche" : ["up", "down", "left", "right"].map((a) => buttonLabel(bindings[a].pad, family)).join("");
  }
  const set = (slot) => {
    const keys = ["up", "left", "down", "right"].map((a) => bindings[a][slot]);
    if (keys.some((k) => !k)) return "";
    if (keys.join() === "ArrowUp,ArrowLeft,ArrowDown,ArrowRight") return "Flèches";
    return keys.map((k) => keyLabel(k, layout)).join("");
  };
  return [set("key1"), set("key2")].filter(Boolean).join(" / ") || "—";
}

/**
 * Fills `{confirm}`, `{cancel}`, `{details}`, `{move}`, `{zones}`, `{menu}`… with
 * the current controls. Unknown placeholders stay untouched.
 */
export function controlText(template, bindings, context = {}) {
  return template.replace(/\{(\w+)\}/g, (whole, name) => {
    if (name === "move") return moveLabel(bindings, context);
    if (name === "zones") return actionLabel(bindings, "prevZone", context) + " · " + actionLabel(bindings, "nextZone", context);
    return bindings[name] ? actionLabel(bindings, name, context) : whole;
  });
}

/** Board footer while choosing a target (keyboard and mouse keep the 1–9 shortcut). */
export function targetingHint(bindings, context, targetCount) {
  const digits = targetCount > 1 ? `1–${Math.min(9, targetCount)}` : "1";
  return context.mode === "gamepad"
    ? controlText("{move} puis {confirm} pour cibler · {cancel} pour annuler", bindings, context)
    : controlText(`Touches ${digits} ou {move} puis {confirm} pour cibler · {cancel} pour annuler`, bindings, context);
}

/** Board footer while browsing with keys or a gamepad. */
export function browsingHint(bindings, context) {
  return controlText("{move} se déplacer · {confirm} choisir · {details} détails · {zones} zones", bindings, context);
}

/** How to play a global power. The pointer gestures stay valid in every mode. */
export function globalPowerHint(bindings, context) {
  if (context.mode === "mouse") return "Double-clic ou glisser sur le plateau pour jouer";
  return controlText("{confirm} pour jouer (ou double-clic, ou glisser sur le plateau)", bindings, context);
}

/** Rules paragraph about controls: pointer first, then keyboard and gamepad as configured. */
export function rulesControlsText(bindings, context) {
  const keyboard = { ...context, mode: "keyboard" };
  const pad = { ...context, mode: "gamepad" };
  return [
    "Glissez un membre sur un objectif, ou sélectionnez-le puis cliquez sur cet objectif. Pour un pouvoir ciblé : clic puis objectif, ou glisser-déposer. Pour un pouvoir global : double-clic ou dépôt sur le plateau. " +
      controlText("{cancel} annule la sélection ou le déplacement en cours, jamais une affectation validée.", bindings, keyboard),
    controlText("Au clavier : {move} pour se déplacer, {confirm} pour choisir un membre puis son objectif, ou pour jouer un pouvoir global ; {cancel} pour annuler, {details} pour les détails, {zones} pour passer de la main au plateau et aux réserves, {endTurn} pour finir le tour, {menu} pour le menu. Les touches 1 à 9 ciblent directement un objectif.", bindings, keyboard),
    controlText("À la manette : {move} pour se déplacer, {confirm} pour valider, {cancel} pour annuler, {details} pour les détails, {zones} pour changer de zone, {endTurn} pour finir le tour, {menu} pour le menu. Les commandes se modifient dans Menu › Options › Commandes.", bindings, pad),
  ];
}
