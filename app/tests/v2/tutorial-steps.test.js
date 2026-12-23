import test from "node:test";
import assert from "node:assert/strict";
import { TUTORIAL_STEPS, stepText, advance, nextIndex, backIndex, indexOf, shouldStart } from "../../src/ui/tutorial/steps.js";
import { defaultBindings, assignBinding } from "../../src/ui/input/bindings.js";

const snap = (over = {}) => ({ selected: null, attached: 0, turn: 1, hasPower: false, ...over });

test("le guide s’ouvre seul au premier tour de la première région, une seule fois", () => {
  const first = { phase: "playing", turn: 1, region: { index: 1 } };
  assert.equal(shouldStart(null, first), true);
  assert.equal(shouldStart({ status: "started" }, first), true, "un guide interrompu reprend à la partie suivante");
  assert.equal(shouldStart({ status: "done" }, first), false);
  assert.equal(shouldStart({ status: "skipped" }, first), false);
  assert.equal(shouldStart(null, { ...first, turn: 2 }), false);
  assert.equal(shouldStart(null, { ...first, region: { index: 2 } }), false);
  assert.equal(shouldStart(null, { ...first, decision: { id: "x" } }), false);
  assert.equal(shouldStart(null, { ...first, phase: "camp" }), false);
  assert.equal(shouldStart({ status: "replay" }, { phase: "playing", turn: 4, region: { index: 3 } }), true, "rejoué depuis Paramètres");
});

test("le guide avance avec les gestes du joueur", () => {
  const hand = indexOf("hand"), target = indexOf("target"), end = indexOf("end");
  assert.equal(advance(hand, snap({ selected: "member" }), snap()), target);
  assert.equal(advance(hand, snap({ selected: "power" }), snap()), hand, "un pouvoir choisi n’est pas un membre");
  assert.equal(advance(target, snap({ selected: null }), snap()), hand, "sélection annulée : retour à la main");
  assert.equal(advance(target, snap({ selected: null, attached: 1 }), snap()), indexOf("final"));
  assert.equal(advance(hand, snap({ attached: 1 }), snap()), indexOf("final"), "un glisser-déposer saute la sélection");
  assert.equal(advance(end, snap({ turn: 2 }), snap({ turn: 1 })), indexOf("done"));
  assert.equal(advance(end, snap({ turn: 1 }), snap({ turn: 1 })), end);
  assert.equal(advance(indexOf("welcome"), snap({ selected: "member" }), snap()), indexOf("welcome"), "les étapes à lire attendent « Suivant »");
});

test("l’étape des pouvoirs n’apparaît que s’il y en a un en main", () => {
  const resources = indexOf("resources");
  assert.equal(nextIndex(resources, snap({ hasPower: true })), indexOf("powers"));
  assert.equal(nextIndex(resources, snap({ hasPower: false })), indexOf("details"));
  assert.ok(TUTORIAL_STEPS.every((step) => step.anchor && step.title));
});

test("les textes nomment les commandes du joueur, souris, clavier ou manette", () => {
  const { bindings } = assignBinding(defaultBindings(), "confirm", "key1", "KeyK");
  const mouse = stepText("hand", bindings, { mode: "mouse" });
  assert.match(mouse, /Cliquez sur un membre/);
  assert.doesNotMatch(mouse, /Entrée/);
  assert.match(stepText("hand", bindings, { mode: "keyboard" }), /appuyez sur K \(la souris/);
  assert.match(stepText("end", bindings, { mode: "keyboard" }), /appuyez sur Espace/, "Espace finit le tour");
  const pad = stepText("target", bindings, { mode: "gamepad", family: "playstation" });
  assert.match(pad, /validez avec ✕ ; ○ annule/);
  assert.doesNotMatch(pad, /touches 1 à 9/);
  assert.match(stepText("powers", bindings, { mode: "mouse" }), /double-clic ou glisser sur le plateau/);
  assert.match(stepText("end", bindings, { mode: "gamepad", family: "playstation" }), /L1 · R1/);
  assert.match(stepText("done", bindings, { mode: "keyboard" }), /P ouvre le Menu/);
  for (const step of TUTORIAL_STEPS)
    for (const mode of ["mouse", "keyboard", "gamepad"])
      assert.doesNotMatch(stepText(step.id, bindings, { mode }), /\{\w+\}/, `${step.id} · ${mode}`);
});

test("« Suivant » est toujours possible, même sans jouer le geste attendu", () => {
  assert.equal(nextIndex(indexOf("hand"), snap()), indexOf("final"), "sans membre placé, l’avertissement « définitive » reste lu");
  assert.equal(nextIndex(indexOf("target"), snap({ selected: "member" })), indexOf("final"));
  assert.equal(nextIndex(indexOf("end"), snap()), indexOf("done"));
  assert.equal(nextIndex(indexOf("hand"), snap({ hasPower: true })), indexOf("final"));
  assert.ok(TUTORIAL_STEPS[indexOf("final")].warning, "l’étape « définitive » est un avertissement");
});

test("« Précédent » revient au conseil d’avant, sans s’arrêter sur une étape qui repartirait seule", () => {
  const history = [indexOf("welcome"), indexOf("hand")];
  assert.equal(backIndex(history, snap()), indexOf("hand"));
  assert.deepEqual(history, [indexOf("welcome")]);
  assert.equal(backIndex([indexOf("welcome"), indexOf("hand"), indexOf("target")], snap()), indexOf("hand"), "pas de choix d’objectif sans membre choisi");
  assert.equal(backIndex([indexOf("welcome"), indexOf("hand")], snap({ selected: "member" })), indexOf("welcome"), "un membre choisi ferait repartir l’étape de la main");
  assert.equal(backIndex([], snap()), -1);
});
