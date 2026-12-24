import test from "node:test";
import assert from "node:assert/strict";
import {
  ACTION_IDS, CONTROLS_KEY, defaultBindings, normalizeBindings, assignBinding,
  actionForKey, actionForButton, loadBindings, saveBindings,
} from "../../src/ui/input/bindings.js";
import { keyLabel, buttonLabel, padFamily, moveLabel, controlText, targetingHint, browsingHint, globalPowerHint, rulesControlsText } from "../../src/ui/input/labels.js";
import { pickInDirection, nearestTo } from "../../src/ui/input/spatial.js";

const memoryStorage = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, String(v)), data };
};

test("les deux configurations clavier et la manette sont prêtes par défaut", () => {
  const b = defaultBindings();
  assert.deepEqual(ACTION_IDS.map((id) => actionForKey(b, b[id].key1)), ACTION_IDS);
  assert.equal(actionForKey(b, "ArrowUp"), "up");
  assert.equal(actionForKey(b, "KeyW"), "up");
  assert.equal(actionForKey(b, "Enter"), "confirm");
  assert.equal(actionForKey(b, "Space"), "endTurn", "Espace finit le tour, comme le grand bouton");
  assert.equal(actionForButton(b, 2), "endTurn");
  assert.equal(actionForKey(b, "Backspace"), "cancel");
  assert.equal(actionForKey(b, "Escape"), "cancel");
  assert.equal(actionForButton(b, 0), "confirm");
  assert.equal(actionForButton(b, 1), "cancel");
  assert.equal(actionForButton(b, 9), "menu");
  assert.equal(actionForKey(b, "Digit1"), null, "les chiffres restent aux objectifs");
});

test("un profil enregistré avant « Fin du tour » donne Espace à la nouvelle action", () => {
  const old = defaultBindings();
  delete old.endTurn;
  old.confirm.key2 = "Space";
  const b = normalizeBindings(old);
  assert.equal(b.confirm.key2, null);
  assert.equal(b.endTurn.key1, "Space");
  assert.equal(actionForKey(b, "Space"), "endTurn");
});

test("une touche reprise ailleurs quitte son ancienne action, avec un avis", () => {
  const b = defaultBindings();
  const { bindings, movedFrom } = assignBinding(b, "details", "key2", "Space");
  assert.equal(bindings.details.key2, "Space");
  assert.equal(bindings.endTurn.key1, null);
  assert.equal(movedFrom, "Fin du tour");
  assert.equal(b.endTurn.key1, "Space", "l’état d’entrée n’est pas modifié");
  const pad = assignBinding(b, "confirm", "pad", 3);
  assert.equal(pad.bindings.confirm.pad, 3);
  assert.equal(pad.movedFrom, "Détails");
  const same = assignBinding(b, "up", "key2", "KeyW");
  assert.equal(same.movedFrom, null);
  const swap = assignBinding(b, "up", "key2", "ArrowUp");
  assert.equal(swap.bindings.up.key1, null);
  assert.equal(swap.movedFrom, null, "déplacer une touche dans la même action ne donne pas d’avis");
});

test("les touches réservées sont refusées et une case peut être effacée", () => {
  const b = defaultBindings();
  assert.match(assignBinding(b, "confirm", "key1", "Digit3").error, /réservée/);
  assert.match(assignBinding(b, "confirm", "key1", "Tab").error, /réservée/);
  assert.equal(assignBinding(b, "menu", "key1", null).bindings.menu.key1, null);
  assert.throws(() => assignBinding(b, "fly", "key1", "KeyZ"));
});

test("un profil abîmé est réparé sans perdre les réglages valides", () => {
  const repaired = normalizeBindings({
    up: { key1: "KeyZ", key2: "ArrowUp" },
    down: { key1: "KeyZ", pad: 99 },
    confirm: { key1: "Digit1" },
    menu: { key2: null },
    nonsense: { key1: "KeyX" },
  });
  assert.equal(repaired.up.key1, "KeyZ");
  assert.equal(repaired.down.key1, null, "une touche ne pilote qu’une action");
  assert.equal(repaired.down.pad, 13, "bouton invalide : valeur par défaut");
  assert.equal(repaired.confirm.key1, "Enter", "touche réservée : valeur par défaut");
  assert.deepEqual(normalizeBindings("abc"), defaultBindings());
});

test("les commandes sont enregistrées et relues", () => {
  const storage = memoryStorage();
  const { bindings } = assignBinding(defaultBindings(), "details", "key1", "KeyK");
  assert.equal(saveBindings(bindings, storage), true);
  assert.ok(storage.data.has(CONTROLS_KEY));
  assert.equal(loadBindings(storage).details.key1, "KeyK");
  storage.setItem(CONTROLS_KEY, "{oops");
  assert.deepEqual(loadBindings(storage), defaultBindings());
  assert.equal(saveBindings(bindings, { setItem() { throw new Error("quota"); } }), false);
});

test("les noms suivent la disposition du clavier et la famille de manette", () => {
  const azerty = new Map([["KeyQ", "a"], ["KeyW", "z"], ["KeyA", "q"]]);
  assert.equal(keyLabel("KeyQ", azerty), "A");
  assert.equal(keyLabel("KeyQ"), "Q");
  assert.equal(keyLabel("Backspace"), "Retour arrière");
  assert.equal(keyLabel(null), "—");
  assert.equal(padFamily("DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)"), "playstation");
  assert.equal(padFamily("Xbox 360 Controller (XInput STANDARD GAMEPAD)"), "xbox");
  assert.equal(buttonLabel(0, "playstation"), "✕");
  assert.equal(buttonLabel(0, "xbox"), "A");
  assert.equal(buttonLabel(30, "playstation"), "Bouton 31");
  const b = defaultBindings();
  assert.equal(moveLabel(b, { mode: "keyboard" }), "Flèches / WASD");
  assert.equal(moveLabel(b, { mode: "keyboard", layout: azerty }), "Flèches / ZQSD");
  assert.equal(moveLabel(b, { mode: "gamepad" }), "Croix ou stick gauche");
});

test("les aides affichées reprennent les touches modifiées", () => {
  const { bindings } = assignBinding(defaultBindings(), "cancel", "key1", "KeyX");
  const keyboard = { mode: "keyboard" }, pad = { mode: "gamepad", family: "playstation" };
  assert.equal(controlText("{confirm} pour jouer", bindings, keyboard), "Entrée pour jouer");
  assert.equal(controlText("{cancel} · {inconnu}", bindings, keyboard), "X / Échap · {inconnu}");
  assert.match(targetingHint(bindings, keyboard, 4), /^Touches 1–4 ou .* pour annuler$/);
  assert.match(targetingHint(bindings, keyboard, 4), /X \/ Échap pour annuler/);
  assert.equal(targetingHint(bindings, pad, 4), "Croix ou stick gauche puis ✕ pour cibler · ○ pour annuler");
  assert.match(browsingHint(bindings, pad), /△ détails · L1 · R1 zones/);
  assert.equal(globalPowerHint(bindings, { mode: "mouse" }), "Double-clic ou glisser sur le plateau pour jouer");
  assert.match(globalPowerHint(bindings, pad), /^✕ pour jouer/);
  const rules = rulesControlsText(bindings, keyboard);
  assert.equal(rules.length, 3);
  assert.match(rules[0], /double-clic ou dépôt sur le plateau/, "la règle des pouvoirs globaux reste écrite");
  assert.match(rules[1], /X \/ Échap pour annuler/);
  assert.match(rules[2], /Menu › Options › Commandes/);
});

test("la navigation spatiale choisit le voisin le plus naturel", () => {
  const box = (left, top, w = 100, h = 40) => ({ rect: { left, top, right: left + w, bottom: top + h } });
  const here = box(100, 100);
  const right = box(260, 100), farRight = box(600, 100), below = box(100, 220), diagonal = box(260, 300);
  const list = [right, farRight, below, diagonal];
  assert.equal(pickInDirection(here.rect, list, "right"), right);
  assert.equal(pickInDirection(here.rect, list, "down"), below);
  assert.equal(pickInDirection(here.rect, list, "left"), null);
  assert.equal(pickInDirection(here.rect, list, "up"), null);
  // A wide control straight below wins over a small one slightly closer but off to the side.
  const wide = box(60, 200, 400), aside = box(520, 160, 30, 30);
  assert.equal(pickInDirection(here.rect, [wide, aside], "down"), wide);
  assert.equal(nearestTo({ x: 600, y: 110 }, list), farRight);
});

test("bas quitte une rangée au lieu de glisser sur le bouton d’à côté", () => {
  const box = (left, top, w, h) => ({ rect: { left, top, right: left + w, bottom: top + h } });
  // The seed field beside the difficulty tabs, a few pixels higher; the departure button is far below.
  const field = box(690, 658, 480, 33), tab = box(515, 666, 160, 37), depart = box(940, 860, 220, 50);
  assert.equal(pickInDirection(field.rect, [tab, depart], "down"), depart);
  assert.equal(pickInDirection(field.rect, [tab, depart], "left"), tab);
});

test("un bouton posé dans le bas d’un lieu s’atteint depuis ce lieu, et en revient", () => {
  const place = { rect: { left: 930, top: 250, right: 1170, bottom: 720 } };
  const pay = { rect: { left: 1100, top: 690, right: 1155, bottom: 710 } };
  assert.equal(pickInDirection(place.rect, [pay], "down"), pay);
  assert.equal(pickInDirection(pay.rect, [place], "up"), place);
});
