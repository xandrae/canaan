import { diversifyRegion } from '../../src/content/v2/expedition-diversity.js';
import { saltRegion } from '../../src/content/v2/salt-region.js';
import test from "node:test";
import assert from "node:assert/strict";
import { createRegionEngine } from "../../src/application/v2/createRegionEngine.js";
import { JourneySession } from "../../src/application/v2/JourneySession.js";
import { JOURNEY_REGIONS } from "../../src/content/v2/journey.js";
import { TACTICAL_POWERS } from "../../src/content/v2/expedition-diversity.js";
import { moveCard, findCard, assertUniqueCards } from "../../src/domain/v2/zones.js";
import { domainValue, totalValue, objectiveDomainValue } from "../../src/domain/v2/modifiers.js";
import { RegionSaveStore } from "../../src/infrastructure/RegionSaveStore.js";
import { canTargetObjective } from "../../src/ui/v2/dragTargets.js";

const act = (e, s, command) => {
  const r = e.dispatch(s, command);
  assert.equal(r.error, null, JSON.stringify(command));
  assertUniqueCards(r.state);
  return r.state;
};
const choose = (e, s, id) => act(e, s, { type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId: id ?? s.decision.options[0].id });
function fixture() {
  const e = createRegionEngine({ journey: true }), s = e.createRun({ seed: 42, config: { handSize: 17 } });
  const legacy=diversifyRegion(saltRegion.region);
  s.objectives=[legacy.main,...legacy.encounters.slice(0,4)].map(o=>({...o,attached:[],status:'active',bornTurn:0}));
  s.region.remaining=legacy.encounters.slice(4);
  s.objectives[0].condition = { type: "total", amount: 999 };
  delete s.objectives[0].threat;
  s.region.pressure = [];
  return { e, s };
}
function add(s, id) {
  const p = { ...structuredClone(TACTICAL_POWERS.find((p) => p.id === id)), id: `test-${id}-${s.cardCount}`, status: "ready" };
  s.zones.hand.push(p); s.cardCount++;
  return p.id;
}
function finishChoices(e, state) {
  let s = state, steps = 0;
  while (s.decision && steps++ < 30) s = s.decision.canSkip ? act(e, s, { type: "SKIP_REWARD", decisionId: s.decision.id }) : choose(e, s);
  assert(steps < 30);
  return s;
}
test("approach refusal leaves the member free; choice is paid once, atomic and replayable", () => {
  const session = new JourneySession({ seed: 42, config: { handSize: 17 } });
  for(const cardId of ['m9','m10'])assert.equal(session.send({type:'ASSIGN',cardId,objectiveId:'granary'}).error,null);
  assert.equal(session.send({type:'END_TURN'}).error,null);
  assert.equal(session.send({ type: "ASSIGN", cardId: "m1", objectiveId: "passage" }).error, null);
  let s = session.getState();
  assert(s.decision.canSkip);
  assert.equal(findCard(s, "m1").zone, "hand");
  const restored = new JourneySession(); restored.restore(session.exportSave());
  assert.deepEqual(restored.getState(), s);
  session.send({ type: "SKIP_REWARD", decisionId: s.decision.id });
  assert.equal(findCard(session.getState(), "m1").zone, "hand");
  session.send({ type: "ASSIGN", cardId: "m1", objectiveId: "passage" });
  s = session.getState(); const before = s.resources.supplies;
  assert.equal(session.send({ type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId: "negotiate" }).error, null);
  s = session.getState();
  assert.equal(s.resources.supplies, before - 1);
  assert.equal(findCard(s, "m1").objectiveId, "passage");
  assert.equal(s.objectives.find((o) => o.id === "passage").condition.domain, "science");
  restored.restore(session.exportSave()); assert.deepEqual(restored.getState(), s);
  const stale = session.send({ type: "CHOOSE_DECISION", decisionId: "old", optionId: "fight" });
  assert(stale.error); assert.deepEqual(session.getState(), s);
});
test("unaffordable approaches are absent and a forged choice cannot commit", () => {
  let { e, s } = fixture(); s.resources.supplies = 0;
  s = act(e, s, { type: "ASSIGN", cardId: "m4", objectiveId: "passage" });
  assert.equal(s.decision.options.length, 1); assert(s.decision.canSkip);
  const r = e.dispatch(s, { type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId: "negotiate" });
  assert(r.error); assert.deepEqual(r.state, s);
});
test("shortcut injuries are mandatory and happen before the preparation reward", () => {
  let { e, s } = fixture();
  s.objectives[2] = { ...structuredClone(JOURNEY_REGIONS.pass.encounters.find((o) => o.id === "bridge")), attached: [], status: "active", bornTurn: 0 };
  s = act(e, s, { type: "ASSIGN", cardId: "m3", objectiveId: "bridge" }); s = choose(e, s, "force");
  s = act(e, s, { type: "ASSIGN", cardId: "m8", objectiveId: "bridge" });
  let r = e.dispatch(s, { type: "END_TURN" }); assert.equal(r.error, null);
  s = r.state; assert(s.decision); assert.equal(s.decision.canSkip, false);
  assert(!s.region.preparations.includes("ouvrage"));
  const events = [...r.events];
  while (s.decision) { r = e.dispatch(s, { type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId: "m3" }); assert.equal(r.error, null); events.push(...r.events); s = r.state; }
  assert.equal(findCard(s, "m3").card.hp, 1);
  assert(s.region.preparations.includes("ouvrage"));
  assert(events.findIndex((e) => e.type === "damage") < events.findIndex((e) => e.type === "preparation"));
});
test("empty-site alarms are once-only; a region victory skips all pending adversity", () => {
  let { e, s } = fixture(); s.turn = 3; s.resources.supplies = 8;
  let r = e.dispatch(s, { type: "END_TURN" }); assert.equal(r.error, null);
  assert.equal(r.state.resources.supplies, 5); assert.equal(r.events.filter((e) => e.type === "alarm-triggered").length, 1);
  r = e.dispatch(r.state, { type: "END_TURN" }); assert.equal(r.state.resources.supplies, 4);
  assert(!r.events.some((e) => e.type === "alarm-triggered"));
  s.objectives[0].condition = { type: "total", amount: 0 };
  s.region.pressure = [{ id: "fatal", turn: 3, label: "Danger", effects: [{ type: "lose-supplies", amount: 12 }] }];
  r = e.dispatch(s, { type: "END_TURN" }); assert.equal(r.state.phase, "camp");
  assert(!r.events.some((e) => ["regional-deadline", "alarm-triggered", "upkeep"].includes(e.type)));
});
test("Diversion cancels local damage and alarm, but not a regional deadline; ward consumes once", () => {
  for (const protection of ["ward", "diversion"]) {
    let { e, s } = fixture(); s.turn = 3; s.resources.supplies = 8;
    const o = s.objectives.find((o) => o.id === "passage");
    delete o.approaches; o.condition = { type: "domain", domain: "guerre", amount: 99 };
    moveCard(s, "m4", { objectiveId: o.id });
    s.region.pressure = [{ id: "test-pressure", turn: 3, label: "Perdre 1 vivre", effects: [{ type: "lose-supplies", amount: 1 }] }];
    if (protection === "ward") o.ward = true;
    else { const id = add(s, "diversion"); s = act(e, s, { type: "PLAY_POWER", cardId: id, objectiveId: o.id }); }
    const r = e.dispatch(s, { type: "END_TURN" }); assert.equal(r.error, null);
    assert.equal(r.state.resources.supplies, 6);
    assert.equal(findCard(r.state, "m4").card.hp, protection === "ward" ? 1 : 2);
    assert(r.events.some((e) => e.type === "regional-deadline"));
  }
});
test("regional hazards never damage a replacement born this turn and thresholds remain bounded", () => {
  let { e, s } = fixture(); s.turn = 3;
  const p = s.objectives.find((o) => o.id === "passage"); delete p.approaches;
  p.reinforcements = { cap: 2 }; p.condition = { type: "domain", domain: "guerre", amount: 7 };
  p.bornTurn = 3;
  s.region.pressure = [{ id: "raise", turn: 3, label: "Hausse", effects: [{ type: "raise-site", objectiveId: "passage", domain: "guerre", amount: 1 }] }];
  s = act(e, s, { type: "END_TURN" }); assert.equal(s.objectives.find((o) => o.id === "passage").condition.amount, 7);
  for (let i = 0; i < 3; i++) s = act(e, s, { type: "END_TURN" });
  assert.equal(s.objectives.find((o) => o.id === "passage").condition.amount, 9);
  assert.equal(s.region.pressureFired.length, 1);
});
test("Marche forcée adds three to one objective total, costs food, expires and cannot stack", () => {
  let { e, s } = fixture(); const id = add(s, "forced-march");
  moveCard(s, "m11", { objectiveId: "bridge" }); moveCard(s, "m4", { objectiveId: "bridge" });
  const o = s.objectives.find((o) => o.id === "bridge"); delete o.threat;
  const before = objectiveDomainValue(s, o, "travail"), food = s.resources.supplies;
  s = act(e, s, { type: "PLAY_POWER", cardId: id, objectiveId: o.id }); s = choose(e, s, "travail");
  let target = s.objectives.find((o) => o.id === "bridge");
  assert.equal(objectiveDomainValue(s, target, "travail"), before + 3); assert.equal(s.resources.supplies, food - 1);
  const nextId = add(s, "forced-march"), copy = structuredClone(s);
  assert(e.dispatch(s, { type: "PLAY_POWER", cardId: nextId, objectiveId: "bridge" }).error); assert.deepEqual(s, copy);
  s = finishChoices(e, act(e, s, { type: "END_TURN" })); target = s.objectives.find((o) => o.id === "bridge");
  assert.equal(objectiveDomainValue(s, target, "travail"), before);
});
test("night work advances a satisfied hold and wounds before normal resolution", () => {
  let { e, s } = fixture(); const id = add(s, "night-work");
  const q = s.region.remaining.find((o) => o.id === "quarry"); s.objectives[1] = { ...structuredClone(q), attached: [], status: "active", bornTurn: 0 };
  moveCard(s, "m10", { objectiveId: q.id });
  s = act(e, s, { type: "PLAY_POWER", cardId: id, objectiveId: q.id });
  assert.equal(s.objectives[1].holdCount, 1); assert.equal(findCard(s, "m10").card.hp, 3);
  assert.equal(findCard(s, id).zone, "exhausted");
  const r = e.dispatch(s, { type: "END_TURN" }); assert.equal(r.error, null);
  assert(r.events.some((event) => event.type === "objective-completed" && event.objectiveId === q.id));
});
test("Presages orders exactly the top three without drawing, duplication or RNG use", () => {
  let { e, s } = fixture(); for (const id of ["m1", "m2", "m3", "m4"]) moveCard(s, id, { zone: "deck" });
  const ids = s.zones.deck.slice(0, 3).map((c) => c.id), rng = s.rng, hand = s.zones.hand.length, id = add(s, "presages");
  s = act(e, s, { type: "PLAY_POWER", cardId: id }); s = choose(e, s, ids[2]); s = choose(e, s, ids[1]);
  assert.deepEqual(s.zones.deck.slice(0, 3).map((c) => c.id), [...ids].reverse()); assert.equal(s.rng, rng); assert.equal(s.zones.hand.length, hand); assertUniqueCards(s);
});
test("night work cannot preserve a completed hold counter if its injury exhausts the group", () => {
  let { e, s } = fixture(); const id = add(s, "night-work");
  const q = s.region.remaining.find((o) => o.id === "quarry");
  s.objectives[1] = { ...structuredClone(q), attached: [], status: "active", bornTurn: 0, holdCount: 1 };
  moveCard(s, "m10", { objectiveId: q.id }); findCard(s, "m10").card.hp = 1;
  s = act(e, s, { type: "PLAY_POWER", cardId: id, objectiveId: q.id });
  assert.equal(findCard(s, "m10").zone, "exhausted"); assert.equal(s.objectives[1].holdCount, 0);
  assert(!e.evaluate(s, s.objectives[1]));
});
test("preparation is for empty non-approach sites and cannot be stacked", () => {
  let { e, s } = fixture(); const id = add(s, "careful-preparation");
  const old = s.objectives.find((o) => o.id === "bridge").condition.rules[0].amount;
  s = act(e, s, { type: "PLAY_POWER", cardId: id, objectiveId: "bridge" }); s = choose(e, s, "travail");
  assert.equal(s.objectives.find((o) => o.id === "bridge").condition.rules[0].amount, old - 2);
  const duplicate = add(s, "careful-preparation");
  assert(e.dispatch(s, { type: "PLAY_POWER", cardId: duplicate, objectiveId: "bridge" }).error);
  assert(e.dispatch(s, { type: "PLAY_POWER", cardId: duplicate, objectiveId: "passage" }).error);
});
test("cantor discount is once per region, targeted only; foreman never adds general influence", () => {
  let { e, s } = fixture(); const m = findCard(s, "m5").card; m.talent = "cantor"; moveCard(s, m.id, { objectiveId: "bridge" }); s.resources.command = 0;
  const p = s.zones.hand.find((c) => c.id === "p3"), o = s.objectives.find((o) => o.id === "bridge");
  assert(canTargetObjective(s, p, o));
  s = act(e, s, { type: "PLAY_POWER", cardId: "p3", objectiveId: "bridge" }); assert.equal(s.resources.command, 0);
  assert(e.dispatch(s, { type: "PLAY_POWER", cardId: "p4", objectiveId: "bridge" }).error);
  assert(e.dispatch(s, { type: "PLAY_POWER", cardId: "p1", objectiveId: "bridge" }).error);
  const foreman = findCard(s, "m10").card; foreman.talent = "foreman";
  assert.equal(domainValue(s, foreman, "travail", o), 5); assert.equal(totalValue(s, foreman), 4);
  assert.equal(domainValue(s, foreman, "travail", { condition: { type: "any", rules: [{ type: "domain", domain: "travail" }, { type: "domain", domain: "science" }] } }), 4);
});
test("pathfinder reveals once per region and medic heals a different surviving participant", () => {
  let { e, s } = fixture(); s = act(e, s, { type: "ASSIGN", cardId: "m8", objectiveId: "granary" });
  assert.equal(s.region.intel.length, 1); assert.equal(s.region.intel[0].id, s.region.remaining[0].id);
  s = act(e, s, { type: "ASSIGN", cardId: "m10", objectiveId: "granary" });
  s = act(e, s, { type: "ASSIGN", cardId: "m11", objectiveId: "granary" });
  findCard(s, "m10").card.talent = "field-medic"; findCard(s, "m8").card.hp = 1;
  const r = e.dispatch(s, { type: "END_TURN" }); assert.equal(r.error, null);
  let state = r.state;
  while (state.decision) state = state.decision.title.includes("Porteur") ? choose(e, state, "m8") : finishChoices(e, state);
  assert.equal(findCard(state, "m8").card.hp, 2);
});
test("exchanging a power preserves all cards including retired powers and permits refusal", () => {
  let { e, s } = fixture();
  const market = JOURNEY_REGIONS.ruins.encounters.find((o) => o.id === "market");
  s.objectives[1] = { ...structuredClone(market), attached: [], status: "active", bornTurn: 0 }; moveCard(s, "m6", { objectiveId: "market" });
  s = act(e, s, { type: "END_TURN" }); assert(s.decision.title.includes("Échanger"));
  s = choose(e, s, "p2"); assert(findCard(s, "p2").zone === "hand");
  const refused = act(e, s, { type: "SKIP_REWARD", decisionId: s.decision.id }); assert.equal(refused.cardCount, 17); assert.notEqual(findCard(refused, "p2").zone, "burned");
  const id = s.decision.options[0].id; s = choose(e, s, id);
  assert.equal(s.cardCount, 18); assert(s.zones.burned.some((c) => c.id === "p2" && c.status === "retired")); assertUniqueCards(s);
});
test("old saves are rejected and archived byte-for-byte before a new ruleset replaces the slot", () => {
  const session = new JourneySession({ seed: 42 }), save = session.exportSave(); const old = { ...save, rulesetId: "canaan.v2.journey.7" };
  assert.throws(() => session.restore(old), /incompatible/); assert.deepEqual(session.exportSave(), save);
  const map = new Map([["run", JSON.stringify(old)]]); const storage = { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
  assert(new RegionSaveStore(() => storage, "run").write(save));
  assert.equal(map.get("run.archive.canaan.v2.journey.7"), JSON.stringify(old)); assert.equal(map.get("run"), JSON.stringify(save));
  const failed = new Map([["run", JSON.stringify(old)]]);
  const blocked = new RegionSaveStore(() => ({ getItem: (k) => failed.get(k) ?? null, setItem: () => { throw Error("quota"); } }), "run");
  assert.equal(blocked.write(save), false); assert.equal(failed.get("run"), JSON.stringify(old));
});
test("known all-on-main blockade still loses, while an unanalysed tactical power keeps it uncertain", () => {
  for (const tactical of [false, true]) {
    let { e, s } = fixture();
    for (const c of [...s.zones.hand].filter((c) => c.type === "minion" && c.id !== "m12")) moveCard(s, c.id, { objectiveId: "main" });
    if (tactical) add(s, "careful-preparation");
    s = act(e, s, { type: "ASSIGN", cardId: "m12", objectiveId: "main" });
    if (!tactical && s.phase === "playing") s = finishChoices(e, act(e,s,{type:"END_TURN"}));
    assert.equal(s.phase, tactical ? "playing" : "lost");
    if (!tactical) assert.equal(s.defeatReason, "blocked");
  }
});
test("the omen screen reads every position of an omen reading, then hands the order back in a row", async () => {
  const { omenOffer } = await import("../../src/ui/v2/OmenChoices.js");
  let { e, s } = fixture(); for (const id of ["m1", "m2", "m3", "m4"]) moveCard(s, id, { zone: "deck" });
  const ids = s.zones.deck.slice(0, 3).map((c) => c.id), id = add(s, "presages");
  s = act(e, s, { type: "PLAY_POWER", cardId: id });
  const offer = omenOffer(s, s.decision);
  assert.deepEqual(offer.cards.map((c) => c.id), ids); assert.deepEqual(offer.placed, []);
  // The screen sends all but the last card, one decision after the other.
  for (const next of [ids[1], ids[2]]) { assert.ok(omenOffer(s, s.decision)); s = choose(e, s, next); }
  assert.equal(s.decision, null);
  assert.deepEqual(s.zones.deck.slice(0, 3).map((c) => c.id), [ids[1], ids[2], ids[0]]);
  assert.equal(omenOffer(s, { options: [{ id: "x", effects: [{ type: "heal-offer" }] }] }), null);
});
test("Rappel au camp takes a discarded living member at random, the old way only when the run predates it", () => {
  const picks = new Set();
  for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
    const e = createRegionEngine({ journey: true }); let s = e.createRun({ seed, config: { handSize: 17 } });
    for (const id of ["m1", "m2", "m3", "m4"]) moveCard(s, id, { zone: "discard" });
    const p = { id: "recall-test", type: "power", name: "Rappel", commandCost: 1, status: "ready", effects: [{ type: "recall", count: 1 }] };
    s.zones.hand.push(p); s.cardCount++;
    const old = structuredClone(s); delete old.recallRandom;
    const r = e.dispatch(s, { type: "PLAY_POWER", cardId: p.id });
    assert.equal(r.error, null);
    picks.add(r.events.find((ev) => ev.type === "recall").cardId);
    const o = e.dispatch(old, { type: "PLAY_POWER", cardId: p.id });
    assert.equal(o.events.find((ev) => ev.type === "recall").cardId, old.zones.discard.find((c) => c.type === "minion" && c.hp > 0).id);
  }
  assert.ok(picks.size > 1, "the same member every time");
});
