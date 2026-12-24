// Opens the board of every region (voyage) and chapter (campaign) in Chromium at several window
// sizes, and lists what cannot be read: texts or seals over one another, cut texts, tiny texts.
//   node scripts/board-readability.mjs [--sizes 360x740,1366x768] [--mode campaign|journey] [--shots folder]
// Needs Playwright. Ends with an error code when something overlaps or is cut.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { serve } from "./lib/serve-for-checks.mjs";
import { playToEnd } from "./lib/playthrough.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const arg = (name) => { const i = process.argv.indexOf("--" + name); return i < 0 ? null : process.argv[i + 1]; };
const sizes = (arg("sizes") ?? "360x740,740x360,820x1180,1366x640,1366x768,1920x1080,3440x1440").split(",").map((t) => t.split("x").map(Number));
const shots = arg("shots");
if (shots) fs.mkdirSync(shots, { recursive: true });

/** Per region: its first board, the one with the most members and signs, and the last one. */
function boards(mode, options, route) {
  const found = new Map();
  playToEnd(mode, options, { route, onState(s) {
    if (s.phase !== "playing") return;
    const weight = s.objectives.reduce((n, o) => n + o.attached.length + (o.status === "active" ? 1 : 0), 0);
    const seen = found.get(s.region.id);
    if (!seen) found.set(s.region.id, { first: s, full: s, last: s, weight });
    else {
      if (weight > seen.weight) Object.assign(seen, { full: s, weight });
      seen.last = s;
    }
  } });
  return [...found].flatMap(([id, b]) => [[id, "arrivee", b.first], [id, "peuple", b.full], [id, "fin", b.last]].map(([region, moment, state]) => ({ mode, region, moment, state })));
}
const wanted = arg("mode");
const all = [
  ...(wanted === "journey" ? [] : boards("campaign", { seed: 42, difficulty: "hard", banner: "builders", heroId: "elem" })),
  ...(wanted === "campaign" ? [] : [["marsh", "oasis"], ["pass", "ruins"]].flatMap((route) =>
    boards("journey", { seed: 42, difficulty: "normal", banner: "builders" }, route))),
].filter((b, i, list) => list.findIndex((x) => x.mode === b.mode && x.region === b.region && x.moment === b.moment) === i);

/** Runs in the page: what a player cannot read on the board. */
function inspectBoard() {
  const problems = [], tiny = {};
  const visible = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  for (const place of document.querySelectorAll(".board .objective")) {
    const box = place.getBoundingClientRect(), items = [];
    const walker = document.createTreeWalker(place, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.textContent.trim(), el = node.parentElement;
      if (!text || !visible(el) || el.closest("[popover], .sr-only, .assigned-member-preview, .objective-preview, .member-token, [data-info]")) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const size = parseFloat(getComputedStyle(el).fontSize) * (el.currentCSSZoom ?? 1);
      if (size < 11) (tiny[Math.round(size * 10) / 10] ??= new Set()).add((el.className || el.tagName.toLowerCase()) + " « " + text.slice(0, 24) + " »");
      for (const r of range.getClientRects()) {
        if (r.width < 1) continue;
        // The line box is taller than the letters: keep the part really inked.
        const trim = Math.max(0, (r.height - size * 0.78) / 2);
        items.push({ el, text, seal: el.closest(".objective-threat-icon, .reward-icon, [class*=reward-icon]"), l: r.left, r: r.right, t: r.top + trim, b: r.bottom - trim });
      }
    }
    const seals = [...place.querySelectorAll(".objective-threat-icon, .objective-reward button, .objective-type-mark, .objective-progress ~ progress, .member-token")].filter(visible)
      .map((el) => { const r = el.getBoundingClientRect(); return { el, text: "[" + (el.className || "progress") + "]", seal: el, l: r.left, r: r.right, t: r.top, b: r.bottom }; });
    const name = place.querySelector("h2").textContent;
    const list = [...items, ...seals];
    for (const [i, a] of list.entries()) {
      if (a.l < box.left - 1 || a.r > box.right + 1 || a.t < box.top - 1 || a.b > box.bottom + 1) problems.push(`${name} : ${a.text} dépasse du parchemin`);
      for (let p = a.el; a.el.contains(p) || (p && p !== place); p = p.parentElement) {
        const style = getComputedStyle(p), c = p.getBoundingClientRect();
        if (style.overflowY !== "visible" && (a.b > c.bottom + 1.5 || a.t < c.top - 1.5) || style.overflowX !== "visible" && (a.r > c.right + 1.5 || a.l < c.left - 1.5)) { problems.push(`${name} : ${a.text} coupé`); break; }
      }
      for (const b of list.slice(i + 1)) {
        if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el) || (a.seal && a.seal === b.seal)) continue;
        if (a.el.matches(".member-token") && b.el.matches(".member-token")) continue;
        const w = Math.min(a.r, b.r) - Math.max(a.l, b.l), h = Math.min(a.b, b.b) - Math.max(a.t, b.t);
        if (w > 1.5 && h > 1.5) problems.push(`${name} : ${a.text} sur ${b.text} (${Math.round(w)}×${Math.round(h)})`);
      }
    }
  }
  // The hand, the reserves and the end of the turn never leave the window: the page does not scroll.
  for (const name of [".end-turn", ".journal-open", ".hand-slot", ".v2-resources-values"]) {
    const r = document.querySelector(name).getBoundingClientRect();
    if (r.width < 1 || r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) problems.push(`${name} hors de la fenêtre`);
  }
  return { problems: [...new Set(problems)], tiny: Object.fromEntries(Object.entries(tiny).map(([k, v]) => [k, [...v]])) };
}

const server = await serve();
const browser = await chromium.launch();
let count = 0;
try {
  const reports = await Promise.all(sizes.map(async ([width, height]) => {
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700, reducedMotion: "reduce" });
    await page.addInitScript(() => localStorage.setItem("canaan.tutorial.v1", JSON.stringify({ version: 1, status: "done" })));
    await page.goto(server.url + "/?engine=v2");
    await page.evaluate(async () => {
      const { V2App } = await import("/src/ui/v2/V2App.js");
      window.board = new V2App(document.getElementById("app"));
      await document.fonts.ready;
    });
    const lines = [], tiny = new Map();
    for (const { mode, region, moment, state } of all) {
      await page.evaluate(async ([mode, state]) => {
        if (board.mode !== mode || board.screen !== "game") board.setMode(mode);
        board.screen = "game";
        board.display = state;
        board.render(state);
        await document.fonts.ready;
        for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame);
      }, [mode, state]);
      const seen = await page.evaluate(inspectBoard);
      const label = `${mode}/${region}/${moment}`;
      for (const p of seen.problems) lines.push(`  ${label} · ${p}`);
      for (const [size, texts] of Object.entries(seen.tiny)) for (const t of texts) tiny.set(t.split(" «")[0], [size, t]);
      if (shots) await page.screenshot({ path: path.join(shots, `${width}-${mode}-${region}-${moment}.png`) });
    }
    await page.close();
    return { width, height, lines, tiny };
  }));
  for (const { width, height, lines, tiny } of reports) {
    count += lines.length;
    console.log(`\n${width}×${height} : ${all.length} plateaux, ${lines.length} problème(s)`);
    for (const l of lines) console.log(l);
    if (width < 700) for (const [, [size, text]] of tiny) console.log(`  texte de ${size} px : ${text}`);
  }
} finally {
  await browser.close();
  server.close();
}
process.exitCode = count ? 1 : 0;
