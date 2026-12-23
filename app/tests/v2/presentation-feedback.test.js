import test from "node:test";
import assert from "node:assert/strict";
import { presentationPlan, effectTone, holdCampaignBoard } from "../../src/ui/v2/PresentationPlan.js";
import { targetForecast, TargetPreview, forecastPosition } from "../../src/ui/v2/TargetPreview.js";
import { journalLines } from "../../src/ui/v2/JournalEntries.js";
import { RegionEffects } from "../../src/ui/v2/RegionEffects.js";
import { presentBatch } from "../../src/ui/v2/BatchEffects.js";
import { createCampaignEngine } from "../../src/application/v2/createCampaignEngine.js";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import { moveCard, findCard } from "../../src/domain/v2/zones.js";
import { ResolutionDirector } from "../../src/application/ResolutionDirector.js";
import { objectivePreviewContent } from "../../src/ui/v2/ObjectivePreview.js";

test("presentation batches retain order and snapshots, never crossing choices, damage, shuffle or recoveries", async () => {
  const events = ["campaign-xp", "campaign-xp", "decision-opened", "damage", "discard", "discard", "turn-started", "draw", "draw", "shuffle", "draw", "recall", "recall"].map((type, i) => ({ type, cardId: `m${i}`, snapshot: { cursor: i } }));
  const original = structuredClone(events), plan = presentationPlan(events);
  assert.deepEqual(plan.flatMap(e => e.events ?? [e]), events);
  assert.deepEqual(plan.map(e => e.operation ?? e.type), ["campaign-xp", "decision-opened", "damage", "discard", "turn-started", "draw", "shuffle", "draw", "recall"]);
  assert.deepEqual(plan[0].snapshot, events[1].snapshot);
  assert.deepEqual(events, original);
  const commits = [];
  const director = new ResolutionDirector({ render: s => commits.push(s.cursor), present: async ({ commit }) => commit() });
  await director.play({ cursor: -1 }, { cursor: 12 }, plan);
  assert.deepEqual(commits, [1, 2, 3, 5, 6, 8, 9, 10, 12, 12]);
});

test("negative effects never use success signals, including ordinary food consumption", () => {
  for (const type of ["damage", "threshold-increased", "supplies-lost", "famine", "alarm-triggered", "defeat"]) assert.equal(effectTone({ type }), "damage");
  assert.equal(effectTone({ type: "supplies", before: 5, after: 2 }), "damage");
  assert.equal(effectTone({ type: "supplies", before: 2, after: 5 }), "success");
  assert.equal(effectTone({ type: "protected" }), "recover");
});

test("assignment projection matches the engine and leaves state, seed and checkpoint untouched", () => {
  const engine = createCampaignEngine();
  const s = engine.createRun({ seed: 42, heroId: "eshara" });
  moveCard(s, "m10", { zone: "hand" });
  const before = structuredClone(s), preview = targetForecast(s, engine, "m10", "warm-oven");
  assert.equal(preview.valid, true);
  assert.equal(preview.danger, false);
  assert.match(preview.lines[0], /Travail \+/);
  assert.deepEqual(s, before);
  const actual = engine.dispatch(s, { type: "ASSIGN", cardId: "m10", objectiveId: "warm-oven" });
  assert.equal(preview.title === "Conditions remplies après la pose", engine.evaluate(actual.state, actual.state.objectives.find(o => o.id === "warm-oven")));
  assert.deepEqual(s, before);
});

test("entry preview shows real wounds, shields and fatal hero engagement", () => {
  const engine = createCampaignEngine();
  const make = () => { const s = engine.createRun({ seed: 42, heroId: "eshara" }); moveCard(s, "m5", { zone: "hand" }); findCard(s, "m5").card.hp = 1; return s; };
  const fatal = make();
  const p = targetForecast(fatal, engine, "m5", "evacuation");
  assert.match(p.title, /Échec immédiat/); assert.match(p.lines.join(" "), /1 → 0 PV/);
  assert.equal(fatal.phase, "playing"); assert.equal(findCard(fatal, "m5").card.hp, 1);
  const protectedState = make(); findCard(protectedState, "m5").card.shield = 1;
  const protectedPreview = targetForecast(protectedState, engine, "m5", "evacuation");
  assert.equal(protectedPreview.danger, false);
  assert.match(protectedPreview.lines.join(" "), /[Pp]rotection/);
  assert.equal(findCard(protectedState, "m5").card.shield, 1);
});

test("forecasts omit empty domain bonuses and explain an empty group instead of blaming resources", () => {
  const engine = createRegionEngine({ journey: true }), state = engine.createRun({ seed: 42, config: { handSize: 17 } });
  const member = state.zones.hand.find(c => c.id === "m5");
  const preview = targetForecast(state, engine, member.id, state.objectives[0].id);
  assert.doesNotMatch(preview.lines.join(" "), /\+0/);
  const power = state.zones.hand.find(c => c.type === "power" && c.effects[0].type === "boost");
  const invalid = targetForecast(state, engine, power.id, state.objectives[0].id);
  assert.match(invalid.lines.join(" "), /Affectez d’abord un membre/);
  state.resources.command = 0;
  assert.match(targetForecast(state, engine, power.id, state.objectives[0].id).lines.join(" "), /manque .* commandement/);
});

test("forecast panel avoids both header and target when space exists below the target", () => {
  const target = { left: 20, top: 110, bottom: 310, width: 290 };
  const p = forecastPosition(target, 310, 120, { width: 740, height: 884 }, 106);
  assert.ok(p.top >= target.bottom);
  assert.ok(p.left >= 8 && p.left + 310 <= 732);
  const lower = { ...target, top: 450, bottom: 650 };
  const q = forecastPosition(lower, 310, 120, { width: 740, height: 884 }, 106);
  assert.ok(q.top >= 106 && q.top + 120 < lower.top);
});

test("journal groups repeated draws and omits internal events instead of adding filler", () => {
  const state = createCampaignEngine().createRun({ seed: 42 });
  state.log = [...Array.from({ length: 5 }, () => ({ type: "draw" })), { type: "internal-event" }, { type: "upkeep", supplies: 8 }];
  assert.deepEqual(journalLines(state), ["Pioche : 5 cartes.", "Consommation : −1 vivre."]);
  assert.equal(state.log.length, 7);
});

test("preview preserves approach choices and rejects invalid targeted powers", () => {
  const engine = createRegionEngine({ journey: true });
  const s = engine.createRun({ seed: 42, config: { handSize: 17 } });
  const power = s.zones.hand.find(c => c.type === "power" && c.effects[0].type === "boost");
  assert.ok(power);
  const result = targetForecast(s, engine, power.id, s.objectives[0].id);
  assert.equal(result.valid, false);
  const objective = s.objectives.find(o => o.kind === "secondary");
  objective.approaches = [{ id: "test", name: "Approche", condition: objective.condition, rewards: [] }];
  const member = s.zones.hand.find(c => c.type === "minion");
  const choice = targetForecast(s, engine, member.id, objective.id);
  assert.match(choice.title, /choix/);
  assert.equal(s.decision, null);
});

test("campaign keeps the last board during departure but never blocks entering a new chapter", () => {
  for (const phase of ["camp", "campaign-complete"]) assert.equal(holdCampaignBoard({ campaign: {}, phase }, true, true), true);
  assert.equal(holdCampaignBoard({ campaign: {}, phase: "playing" }, true, true), false);
  assert.equal(holdCampaignBoard({ campaign: {}, phase: "camp" }, true, false), false);
  assert.equal(holdCampaignBoard({ campaign: {}, phase: "camp" }, false, true), false);
});

test("neutralized antagonist details no longer advertise an active threat", () => {
  const engine = createCampaignEngine(), s = engine.createRun({ seed: 42 });
  const antagonist = s.objectives.find(o => o.kind === "antagonist");
  assert.ok(objectivePreviewContent(s, antagonist).dangers.some(text => text.includes("blessure")));
  antagonist.status = "completed";
  assert.deepEqual(objectivePreviewContent(s, antagonist).dangers, ["Opposition neutralisée : sa menace ne s’applique plus."]);
  assert.equal(antagonist.globalThreat, true);
});

test("card batches fly before commit and present recoveries after the normal draw without changing order", async () => {
  const originalMatch = globalThis.matchMedia;
  globalThis.matchMedia = () => ({ matches: false });
  try {
    const trace = [], root = { querySelector: selector => selector };
    // Each real card travels between its pile and its own place in the hand.
    const node = (id) => ({ id, getBoundingClientRect: () => ({ left: 0, top: 0, width: 80, height: 100 }),
      animate: (frames) => { trace.push(`travel:${id}:${frames[0].translate === "0 0" ? "out" : "in"}`); return { finished: Promise.resolve(), cancel() {} }; } });
    const view = { zone: node, card: node, highlight() {}, caption(_anchor, data) { trace.push(data.title); }, announce() {} };
    for (const operation of ["discard", "draw", "recall"]) {
      await presentBatch({ event: { operation, events: [{ cardId: "m1" }, { cardId: "m2" }] }, signal: { aborted: false }, commit: () => trace.push(`commit:${operation}`), wait: async () => {}, getSpeed: () => 1, isSkipping: () => false }, view, root, []);
    }
    assert.ok(trace.indexOf("travel:m1:out") < trace.indexOf("commit:discard"), "a discarded card leaves the hand before the board changes");
    assert.ok(trace.indexOf("commit:draw") < trace.indexOf("travel:m2:in"), "a drawn card comes to its own place once it is in the hand");
    assert.ok(trace.indexOf("commit:draw") < trace.indexOf("commit:recall"));
    assert.ok(trace.includes("Retour en main"));
  } finally { globalThis.matchMedia = originalMatch; }
});

test("XP batch makes a single caption and commits only the supplied final snapshot", async () => {
  const engine = createCampaignEngine(), s = engine.createRun({ seed: 42 });
  let commits = 0, captions = 0, pauses = 0;
  await presentBatch({ event: { operation: "campaign-xp", events: [{ cardId: "m1", amount: 1 }, { cardId: "m2", amount: 2 }] }, after: s, commit: () => commits++, wait: async () => pauses++ }, { caption(_a, data) { captions++; assert.match(data.subtitle, /\+1/); assert.match(data.subtitle, /\+2/); }, announce() {} }, { querySelector() {} }, []);
  assert.equal(commits, 1); assert.equal(captions, 1); assert.equal(pauses, 1);
});

test("targeting preview disposes its top-layer panel, arrow and listeners on click or board replacement", () => {
  const originals = { document: globalThis.document, window: globalThis.window, matchMedia: globalThis.matchMedia, innerWidth: globalThis.innerWidth, innerHeight: globalThis.innerHeight };
  class Node extends EventTarget {
    constructor(tag = "div") { super(); this.tag = tag; this.style = {}; this.attributes = {}; this.children = []; this.isConnected = true; this.classList = { add() {} }; }
    append(...nodes) { this.children.push(...nodes); }
    setAttribute(key, value) { this.attributes[key] = value; }
    getAttribute(key) { return this.attributes[key] ?? null; }
    removeAttribute(key) { delete this.attributes[key]; }
    remove() { this.isConnected = false; }
    querySelector() { return null; }
    showPopover() { this.open = true; }
    getBoundingClientRect() { return { left: 300, top: 100, width: 200, height: 150, right: 500, bottom: 250 }; }
    animate() { return { cancel() {} }; }
    contains() { return false; }
  }
  const body = new Node(), listeners = new Set();
  globalThis.document = { body, createElement: tag => new Node(tag), createElementNS: (_ns, tag) => new Node(tag) };
  globalThis.window = { addEventListener: (_type, fn) => listeners.add(fn), removeEventListener: (_type, fn) => listeners.delete(fn) };
  globalThis.matchMedia = () => ({ matches: true }); globalThis.innerWidth = 1140; globalThis.innerHeight = 825;
  try {
    const engine = createCampaignEngine(), state = engine.createRun({ seed: 42 }); moveCard(state, "m10", { zone: "hand" });
    const target = new Node(); target.id = "objective-warm-oven";
    const source = new Node(); source.getBoundingClientRect = () => ({ left: 50, top: 550, width: 100, height: 120 });
    const root = { querySelectorAll: () => [target], querySelector: selector => selector.startsWith("#objective") ? target : source };
    const preview = new TargetPreview(root);
    preview.bind(state, engine, "m10", false);
    target.dispatchEvent(new Event("pointerenter"));
    assert.ok(body.children.some(n => n.tag === "aside" && n.open));
    assert.ok(body.children.some(n => n.tag === "svg"));
    assert.match(source.getAttribute("aria-describedby"), /^target-forecast-/);
    assert.ok(listeners.size);
    target.dispatchEvent(new Event("click"));
    assert.ok(body.children.every(n => !n.isConnected)); assert.equal(listeners.size, 0);
    assert.equal(source.getAttribute("aria-describedby"), null);
    preview.bind(state, engine, "m10", false); preview.show("warm-oven");
    preview.cancel();
    const count = body.children.length;
    target.dispatchEvent(new Event("pointerenter"));
    assert.equal(body.children.length, count); assert.equal(listeners.size, 0);
  } finally { Object.assign(globalThis, originals); }
});

test("effect adapter highlights the actual wounded member and gives antagonist success a distinct caption", async () => {
  const engine = createCampaignEngine(), before = engine.createRun({ seed: 42 });
  const member = { closest: () => null }, objective = {};
  const marks = [], captions = [];
  const visual = new RegionEffects({ querySelector: () => objective }, () => {});
  visual.shared = {
    card: id => id ? member : null, objective: () => objective,
    highlight(node, kind) { marks.push([node, kind]); },
    caption(_node, data) { captions.push(data); },
  };
  const ctx = event => ({ event, before, commit() {}, wait: async () => {}, isSkipping: () => false, signal: { aborted: false } });
  await visual.present(ctx({ type: "damage", cardId: "m10", before: 3, after: 2, source: "unknown" }));
  assert.ok(marks.some(([node, kind]) => node === member && kind === "damage-target"));
  const antagonist = before.objectives.find(o => o.kind === "antagonist");
  await visual.present(ctx({ type: "objective-completed", objectiveId: antagonist.id }));
  assert.equal(captions.at(-1).title, "Opposition neutralisée");
  assert.match(captions.at(-1).subtitle, /sa menace cesse/);
});
