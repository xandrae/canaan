import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { playToEnd } from "../../scripts/lib/playthrough.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8").replace(/\r\n/g, "\n");

test("the readability rules come last, so that no older layout covers a condition again", () => {
  const imports = [...read("../../src/ui/styles/index.css").matchAll(/@import "\.\/(.+?)";/g)].map((m) => m[1]);
  assert.deepEqual(imports.slice(-4), ["phone-campaign-board.css", "board-readability.css", "short-window.css", "screens-readability.css"]);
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

test("the rules and the legend of the signs scroll together: neither can squeeze the other out", () => {
  assert.match(read("../../src/ui/v2/V2App.js"), /class="v2-detail-body" tabindex="0"[\s\S]{0,200}<ul class="v2-detail-list">/);
  const css = read("../../src/ui/styles/typography.css");
  assert.match(css, /\.v2-detail-body \{[^}]*overflow-y: auto;/);
  assert.match(css, /\.v2-detail-body \.v2-detail-list \{ max-height: none;/);
});

test("Space ends the turn, it never spends the power that is focused", () => {
  assert.doesNotMatch(read("../../src/ui/v2/RegionHand.js"), /\["Enter", " "\]/);
});

test("the board has a page title for screen readers", () => {
  assert.match(read("../../src/ui/v2/V2App.js"), /<h1 class="v2-region-heading">/);
});

test("in a short window the board alone scrolls: the hand and the end of the turn stay in it", () => {
  const css = read("../../src/ui/styles/short-window.css");
  assert.match(css, /@media \(min-width: 621px\) and \(max-height: 699px\)/);
  assert.match(css, /\.v2-shell \.board \{[^}]*overflow: hidden auto;/);
  assert.match(css, /\.v2-shell\.game-shell \{ height: 100dvh; min-height: 0; \}/);
  // The wide table starts exactly where the short window stops: no height without a layout.
  assert.match(read("../../src/ui/styles/table-layout.css"), /\(min-height: 700px\)/);
});

test("the warning of a definitive choice is light on its dark button", () => {
  assert.match(read("../../src/ui/styles/screens-readability.css"), /button\.tactical-option small \{ color: #f0dcae; font-size: 12px; \}/);
});
