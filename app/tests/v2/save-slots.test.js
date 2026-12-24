import test from "node:test";
import assert from "node:assert/strict";
import { listArchives, archiveText, clearArchives, PROFILES, profileNumber, saveKey, describeSave, clearProfile, exportText, readExport, storeImport } from "../../src/ui/v2/saveSlots.js";
import { CampaignSession } from "../../src/application/v2/CampaignSession.js";
import { JourneySession } from "../../src/application/v2/JourneySession.js";

function memory(entries = {}) {
  const data = new Map(Object.entries(entries));
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
    removeItem: (k) => data.delete(k),
    keys: () => [...data.keys()],
    key: (i) => [...data.keys()][i] ?? null,
    get length() { return data.size; },
  };
}

test("le profil 1 garde les clés d’origine, les profils 2 et 3 ont les leurs", () => {
  assert.deepEqual(PROFILES, [1, 2, 3]);
  assert.equal(saveKey(1, "journey"), "canaan.v2.journey-save");
  assert.equal(saveKey(1, "campaign"), "canaan.v2.campaign-save");
  assert.equal(saveKey(2, "journey"), "canaan.v2.journey-save.p2");
  assert.equal(saveKey(3, "campaign"), "canaan.v2.campaign-save.p3");
  assert.equal(profileNumber("7"), 1, "un profil inconnu retombe sur le premier");
  assert.equal(profileNumber(null), 1);
});

test("un profil résume sa partie, signale une sauvegarde illisible sans la toucher", () => {
  const session = new JourneySession({ seed: 7, banner: "builders", difficulty: "normal" });
  const storage = memory({ [saveKey(2, "journey")]: JSON.stringify(session.exportSave()), [saveKey(3, "journey")]: "{ abîmée" });
  assert.equal(describeSave(1, "journey", storage).status, "empty");
  const summary = describeSave(2, "journey", storage);
  assert.equal(summary.status, "save");
  assert.match(summary.text, /Région 1\/5/);
  assert.equal(describeSave(3, "journey", storage).status, "unreadable");
  assert.equal(storage.getItem(saveKey(3, "journey")), "{ abîmée");
});

test("supprimer un profil efface ses sauvegardes et ses archives, pas celles des autres", () => {
  const storage = memory({
    [saveKey(1, "journey")]: "1", [saveKey(2, "journey")]: "2", [saveKey(2, "campaign")]: "2c",
    "canaan.v2.journey-save.p2.archive.ancienne": "vieille",
  });
  clearProfile(2, storage);
  assert.deepEqual(storage.keys().sort(), [saveKey(1, "journey")], "les archives du profil partent avec lui");
});

test("les anciennes sauvegardes se listent par profil, se lisent et s’effacent sans toucher aux parties", () => {
  const storage = memory({
    [saveKey(1, "journey")]: "partie 1",
    [saveKey(2, "journey")]: "partie 2",
    [saveKey(1, "journey") + ".archive.journey.9"]: "ancien voyage",
    [saveKey(1, "campaign") + ".archive.campaign.2"]: "ancienne campagne",
    [saveKey(2, "journey") + ".archive.journey.10"]: "ancien voyage du profil 2",
  });
  const found = listArchives(1, storage);
  assert.deepEqual(found.map((a) => [a.mode, a.rules]), [["campaign", "campaign.2"], ["journey", "journey.9"]]);
  assert.equal(archiveText(found[1], storage), "ancien voyage");
  clearArchives(1, storage);
  assert.deepEqual(listArchives(1, storage), []);
  assert.equal(listArchives(2, storage).length, 1, "un autre profil garde les siennes");
  assert.equal(storage.getItem(saveKey(1, "journey")), "partie 1");
});

function played(session) {
  const card = session.getState().zones.hand.find((c) => c.type === "minion");
  const place = session.getState().objectives.find((o) => o.kind === "main");
  assert.equal(session.send({ type: "ASSIGN", cardId: card.id, objectiveId: place.id }).error, null);
  return session;
}

test("une sauvegarde exportée se retrouve à l’identique dans un autre profil", () => {
  for (const [mode, session] of [
    ["journey", played(new JourneySession({ seed: 7, banner: "builders", difficulty: "hard" }))],
    ["campaign", played(new CampaignSession({ seed: 7, banner: "builders", difficulty: "hard", heroId: "elem" }))],
  ]) {
    const storage = memory({ [saveKey(1, mode)]: JSON.stringify(session.exportSave()) });
    const found = readExport(exportText(1, mode, storage));
    assert.equal(found.mode, mode);
    assert.equal(storeImport(3, found, storage), true);
    assert.equal(storage.getItem(saveKey(3, mode)), storage.getItem(saveKey(1, mode)));
    assert.equal(describeSave(3, mode, storage).status, "save");
  }
  assert.equal(exportText(2, "journey", memory()), null);
});

test("le bilan de fin de voyage s’importe, et une partie d’avant garde sa règle de rappel", () => {
  const save = played(new JourneySession({ seed: 7 })).exportSave();
  delete save.recall;
  const found = readExport(JSON.stringify({ report: {}, save }));
  assert.equal(found.mode, "journey");
  assert.equal(found.save.recall, undefined);
});

test("un fichier étranger, abîmé ou d’une autre version est refusé sans rien écrire", () => {
  const save = new JourneySession({ seed: 7 }).exportSave();
  for (const text of ["", "{ abîmé", "null", "[]", '{"format":"toString"}', "x".repeat(2_000_001),
    JSON.stringify({ ...save, rulesetId: "journey.1" }),
    JSON.stringify({ ...save, commands: [{ type: "TRICHE" }] })]) {
    assert.ok(readExport(text).error, text.slice(0, 40));
  }
});
