import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { playToEnd } from "../../scripts/lib/playthrough.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8").replace(/\r\n/g, "\n");

test("the readability rules come last, so that no older layout covers a condition again", () => {
  const imports = [...read("../../src/ui/styles/index.css").matchAll(/@import "\.\/(.+?)";/g)].map((m) => m[1]);
  assert.deepEqual(imports.slice(-2), ["phone-campaign-board.css", "board-readability.css"]);
});

test("what a place brings to the main road is never cut", () => {
  assert.match(read("../../src/ui/styles/board-readability.css"), /\.main-link > span \{ white-space: normal; overflow: visible; \}/);
});

test("on a phone the main road grows with its words, voyage and campaign alike", () => {
  const css = read("../../src/ui/styles/phone-campaign-board.css");
  assert.match(css, /\.v2-shell \.board \{ grid-template-rows: max-content max-content;/);
  assert.match(css, /\.main-pressure-label \{ font-size: 11px;/);
});

test("a place without room for its picture keeps its seal when it is won", () => {
  assert.match(read("../../src/ui/v2/placeArt.js"), /classList\.toggle\("has-thin-art"/);
  assert.match(read("../../src/ui/styles/board-readability.css"), /\.v2-completed\.has-thin-art::after/);
});

test("the player used by the interface checks crosses the five regions of a voyage", () => {
  const regions = new Set();
  const session = playToEnd("journey", { seed: 42, difficulty: "hard", banner: "builders" }, {
    route: ["marsh", "oasis"],
    onState: (s) => regions.add(s.region.id),
  });
  assert.equal(session.getState().phase, "won");
  assert.deepEqual([...regions], ["salt-region", "marsh", "oasis", "highlands", "canaan"]);
});
