import test from "node:test";
import assert from "node:assert/strict";
import { CampaignSession } from "../../src/application/v2/CampaignSession.js";
import { CampaignSaveStore } from "../../src/infrastructure/CampaignSaveStore.js";
import { RegionSaveStore } from "../../src/infrastructure/RegionSaveStore.js";

// Synthetic transitions exercise persistence, without deciding campaign gameplay.
const options = { seed: 42, difficulty: "normal" };
const engine = {
  createRun: ({ seed, difficulty }) => ({ rulesetId: "campaign.test.1", seed, difficulty, chapter: 0, facts: [] }),
  dispatch(state, command) {
    state.facts.push(command.fact);
    if (command.type !== "NEXT") return { state, events: [], error: "invalide" };
    state.chapter++;
    state.seed = (state.seed + 123) >>> 0;
    return { state, events: [{ type: "chapter", chapter: state.chapter }], error: null };
  },
};

test("campaign replay preserves options, random cursor and facts across synthetic chapters", () => {
  const session = new CampaignSession(options, engine);
  const command = { type: "NEXT", fact: "evacuation" };
  const result = session.send(command);
  command.fact = "modified";
  result.state.facts.push("modified");
  session.send({ type: "NEXT", fact: "halte" });
  const restored = new CampaignSession({ ...options, seed: 1 }, engine);
  restored.restore(session.exportSave());
  assert.deepEqual(restored.getState(), session.getState());
  assert.deepEqual(restored.options, options);
  assert.deepEqual(restored.getState().facts, ["evacuation", "halte"]);
});

test("campaign rejects invalid actions and restores atomically after a bad late command", () => {
  const session = new CampaignSession(options, engine);
  session.send({ type: "NEXT", fact: "kept" });
  const before = session.exportSave();
  const state = session.getState();
  assert.ok(session.send({ type: "INVALID", fact: "discarded" }).error);
  const broken = structuredClone(before);
  broken.commands.push({ type: "INVALID" });
  assert.throws(() => session.restore(broken));
  assert.deepEqual(session.exportSave(), before);
  assert.deepEqual(session.getState(), state);
  for (const patch of [{ format: "canaan-region" }, { version: 2 }, { rulesetId: "campaign.old" }, { options: { seed: -1 } }])
    assert.throws(() => session.restore({ ...before, ...patch }));
  assert.deepEqual(session.getState(), state);
});

test("campaign storage leaves quick journey untouched and archives incompatible campaigns", () => {
  const data = new Map();
  const storage = () => ({ getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) });
  const quick = new RegionSaveStore(storage);
  assert.equal(quick.write({ rulesetId: "journey.11", commands: [] }), true);
  const quickBefore = quick.read();
  const store = new CampaignSaveStore(storage);
  const save = new CampaignSession(options, engine).exportSave();
  assert.equal(store.write(save), true);
  assert.equal(store.write({ ...save, rulesetId: "campaign.test.2" }), true);
  assert.deepEqual(JSON.parse(data.get("canaan.v2.campaign-save.archive.campaign.test.1")), save);
  assert.equal(store.write({ ...save, format: "canaan-region" }), false);
  assert.deepEqual(quick.read(), quickBefore);
  const blocked = new CampaignSaveStore(() => ({ getItem: key => data.get(key) ?? null, setItem() { throw Error("quota"); } }));
  const previous = store.read();
  assert.equal(blocked.write(save), false);
  assert.deepEqual(store.read(), previous);
});
test("Rappel au camp is drawn at random in new runs, while older saves replay with the longest discarded", async () => {
  const { RegionSession } = await import("../../src/application/v2/RegionSession.js");
  const fresh = new RegionSession({ seed: 7 });
  assert.equal(fresh.getState().recallRandom, true);
  assert.equal(fresh.exportSave().recall, "random");
  const older = { ...fresh.exportSave() }; delete older.recall;
  const replayed = new RegionSession({ seed: 1 }); replayed.restore(older);
  assert.equal(replayed.getState().recallRandom, undefined);
  assert.equal(replayed.exportSave().recall, undefined);
  const again = new RegionSession({ seed: 1 }); again.restore(fresh.exportSave());
  assert.equal(again.getState().recallRandom, true);
});
