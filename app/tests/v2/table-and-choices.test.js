import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Line endings depend on the checkout (CRLF on Windows): the patterns below expect LF.
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8").replace(/\r\n/g, "\n");

test("the wide table spreads the ledger around the hand: reserves and draw pile left, discard and spent right", () => {
  const css = read("../../src/ui/styles/table-layout.css");
  const areas = css.match(/grid-template-areas:([^;]+);/)[1];
  assert.match(areas, /"reserves deck hand discard discard end"/);
  assert.match(areas, /"reserves deck hand exhausted burned end"/);
  assert.match(css, /board board board board board board/, "the places take the whole width");
  assert.match(read("../../src/ui/styles/index.css"), /@import "\.\/table-layout\.css";/);
  const resources = read("../../src/ui/v2/RegionResources.js");
  assert.match(resources, /class="table-reserves"/);
  assert.match(resources, /is-empty/, "an empty pile is drawn as an empty place");
});

test("a card choice deals every card at once, without pages, and the chosen card is taken from the lifted one", () => {
  const source = read("../../src/ui/v2/CardChoices.js");
  assert.doesNotMatch(source, /reward-pagination|data-next|data-prev/);
  assert.match(source, /draft-fan/);
  assert.match(source, /draft-take/);
  assert.match(source, /prefers-reduced-motion/, "the flight is skipped when motion is reduced");
  const css = read("../../src/ui/styles/card-draft.css");
  assert.match(css, /@keyframes draft-deal/);
  assert.match(css, /prefers-reduced-motion: reduce/);
});

test("a profile is deleted from the list of profiles, and only after its own confirmation", () => {
  const launcher = read("../../launcher/launcher.js");
  const profiles = launcher.slice(launcher.indexOf("function profilesMenu"), launcher.indexOf("function profileMenu"));
  assert.match(profiles, /side: lines\.length \|\| listArchives\(p\)\.length \? \{ label: "Supprimer", run: \(\) => \{[^}]*deleteMenu\(p\)/);
  assert.doesNotMatch(launcher, /"Supprimer le profil"/, "no second way to delete inside the profile");
  const confirm = launcher.slice(launcher.indexOf("function deleteMenu"), launcher.indexOf("function announce"));
  assert.match(confirm, /Supprimer définitivement/);
  assert.match(confirm, /back\("Annuler"\),\n  \], \(\) => profilesMenu\(profile - 1\), 1\);/, "Annuler is selected first");
});

test("the rows drawn over a place let the chosen card through, except their own buttons", () => {
  const css = read("../../src/ui/styles/place-target.css");
  assert.match(css, /\.objective-effects,[\s\S]*\.attached-members \{ pointer-events: none; \}/);
  assert.match(css, /\.objective-effects button,[\s\S]*pointer-events: auto/);
  assert.match(read("../../src/ui/styles/index.css"), /@import "\.\/place-target\.css";/);
});

test("a card choice opens on the lifted card, not on the arrow beside the fan", () => {
  assert.match(read("../../src/ui/v2/CardChoices.js"), /entries\[0\]\.button\.dataset\.firstFocus = "";/);
  assert.match(read("../../src/ui/components/Dialog.js"), /querySelector\("\[data-first-focus\]"\) \?\?/);
});

test("a single click never takes a card: the pointer lifts it first, whatever the focus did", () => {
  const source = read("../../src/ui/v2/CardChoices.js");
  assert.match(source, /e\.detail \? clicked === entry : picked === entry/);
});

test("the board keeps its scroll when it is drawn again, and starts at the top of a new region", () => {
  assert.match(read("../../src/ui/v2/RegionBoard.js"), /board\.dataset\.region = s\.region\.id;/);
  const app = read("../../src/ui/v2/V2App.js");
  assert.match(app, /oldBoard\?\.dataset\.region === s\.region\.id \? oldBoard\.scrollTop : 0/);
  assert.match(app, /querySelector\("\.board"\)\.scrollTop = boardScroll/);
});
