// Opens every screen outside the board (title, caravan, hero, prologue, halts, routes, choice
// windows, ends) in Chromium at several window sizes, and lists what cannot be read or touched:
// page wider than the window, cut texts, buttons out of reach, and on phones tiny texts or buttons.
//   node scripts/screens-readability.mjs [--sizes 360x740,1366x768] [--shots folder]
// Needs Playwright. Ends with an error code when something is found.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { serve } from "./lib/serve-for-checks.mjs";
import { playToEnd } from "./lib/playthrough.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const arg = (name) => { const i = process.argv.indexOf("--" + name); return i < 0 ? null : process.argv[i + 1]; };
const sizes = (arg("sizes") ?? "360x740,740x360,820x1180,1366x768,3440x1440").split(",").map((t) => t.split("x").map(Number));
const shots = arg("shots");
if (shots) fs.mkdirSync(shots, { recursive: true });

/** The first state of each kind of screen or window met in a whole game. */
function screens(mode, options, route) {
  const found = new Map();
  playToEnd(mode, options, { route, onState(s, session) {
    const kind = s.decision
      ? "choix-" + [s.phase, s.decision.kind ?? s.decision.type ?? s.decision.reason, s.decision.options.length].join("-")
      : s.phase === "playing" ? null : s.phase + (s.phase === "camp" ? "-" + s.region.id : "");
    if (kind && !found.has(kind)) found.set(kind, { save: session.exportSave(), state: s });
  } });
  return [...found].map(([kind, { state }]) => ({ name: `${mode}-${kind}`.replace(/[^\w-]+/g, "_"), mode, options, state }));
}
const all = [
  ...["menu", "caravan", "hero-selection", "prologue"].map((screen) => ({ name: screen, mode: screen === "hero-selection" ? "campaign" : "journey", screen })),
  ...screens("journey", { seed: 42, difficulty: "normal", banner: "builders" }, ["marsh", "oasis"]),
  ...screens("campaign", { seed: 42, difficulty: "hard", banner: "builders", heroId: "elem" }),
];

/** Runs in the page: what a player cannot read or reach on the screen or window in front. */
function inspect(phone) {
  const root = [...document.querySelectorAll("dialog[open]")].at(-1) ?? document.getElementById("app"), problems = new Set();
  const visible = (el) => el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  if (document.documentElement.scrollWidth > innerWidth + 1) problems.add(`page plus large que la fenêtre (${document.documentElement.scrollWidth} px)`);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  /** The boxes that hide or scroll what goes past them, up to the page itself. */
  function reach(el, r, label) {
    for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
      const style = getComputedStyle(p), c = p.getBoundingClientRect();
      if (style.display === "inline" || style.display === "contents") continue;
      // What a box scrolls stays reachable: from there on, the box itself has to be.
      if (/auto|scroll/.test(style.overflowY) && p.scrollHeight > p.clientHeight + 1 || /auto|scroll/.test(style.overflowX) && p.scrollWidth > p.clientWidth + 1) return;
      if (/hidden|clip/.test(style.overflowY) && (r.bottom > c.bottom + 2 || r.top < c.top - 2) || /hidden|clip/.test(style.overflowX) && (r.right > c.right + 2 || r.left < c.left - 2)) { problems.add(`${label} coupé par .${String(p.className).split(" ")[0] || p.tagName}`); return; }
      if (style.position === "fixed" || p.tagName === "DIALOG") { if (r.bottom > innerHeight + 2 || r.top < -2) problems.add(`${label} hors de la fenêtre`); return; }
    }
    if (r.right > innerWidth + 1 || r.left < -1 || r.top + scrollY < -1) problems.add(`${label} hors de la fenêtre`);
  }
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent.trim(), el = node.parentElement;
    if (!text || !visible(el) || el.closest("[popover]:not(:popover-open), .sr-only, svg, option, script, style, [aria-hidden=true]")) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    const r = range.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || el.getBoundingClientRect().width <= 1) continue;
    const label = `« ${text.slice(0, 30)} »`, size = parseFloat(getComputedStyle(el).fontSize) * (el.currentCSSZoom ?? 1);
    if (phone && size < 10.95) problems.add(`${label} écrit en ${Math.round(size * 10) / 10} px (.${String(el.className).split(" ")[0] || el.tagName.toLowerCase()})`);
    if (getComputedStyle(el).webkitLineClamp === "none") reach(el, r, label);
  }
  for (const el of root.querySelectorAll("button, a[href], select, summary, input")) {
    if (!visible(el) || el.disabled) continue;
    const box = (el.matches("input") && el.closest("label") || el).getBoundingClientRect(), grown = getComputedStyle(el, "::after");
    if (box.width < 2) continue;
    const grows = grown.position === "absolute" && grown.content !== "none";
    const w = Math.max(box.width, grows ? parseFloat(grown.width) || 0 : 0), h = Math.max(box.height, grows ? parseFloat(grown.height) || 0 : 0);
    const label = `[${(el.getAttribute("aria-label") ?? (el.textContent.trim() || el.tagName)).slice(0, 30)}]`;
    if (phone && (w < 23.5 || h < 23.5)) problems.add(`${label} mesure ${Math.round(w)}×${Math.round(h)} px`);
    reach(el.parentElement, box, label);
  }
  return [...problems];
}

const server = await serve();
const browser = await chromium.launch();
let count = 0;
try {
  const reports = await Promise.all(sizes.map(async ([width, height]) => {
    const phone = Math.min(width, height) < 621, lines = [];
    const page = await browser.newPage({ viewport: { width, height }, hasTouch: phone, reducedMotion: "reduce" });
    page.on("pageerror", (e) => lines.push("  erreur de page : " + e.message));
    await page.addInitScript(() => localStorage.setItem("canaan.tutorial.v1", JSON.stringify({ version: 1, status: "done" })));
    await page.goto(server.url + "/?engine=v2");
    for (const view of all) {
      await page.evaluate(async (view) => {
        const { V2App } = await import("/src/ui/v2/V2App.js");
        window.game?.dialog?.close?.();
        document.querySelectorAll("dialog").forEach((d) => d.remove());
        const old = document.getElementById("app"), fresh = old.cloneNode(false);
        old.replaceWith(fresh);
        const app = window.game = new V2App(fresh);
        app.setMode(view.mode);
        if (!view.state) {
          app.screen = view.screen;
          app.render();
        } else {
          app.screen = "game";
          app.display = view.state;
          app.session = { options: view.options, engine: app.session?.engine, getState: () => view.state, exportSave: () => ({}) };
          app.render(view.state);
          if (view.state.decision) app.showDecision(view.state);
        }
        scrollTo(0, 0);
        await document.fonts.ready;
        for (let i = 0; i < 6; i++) await new Promise(requestAnimationFrame);
      }, view).catch((e) => lines.push(`  ${view.name} · ne s’ouvre pas : ${e.message.split("\n").slice(0, 3).join(" ")}`));
      for (const p of await page.evaluate(inspect, phone)) lines.push(`  ${view.name} · ${p}`);
      if (shots) await page.screenshot({ path: path.join(shots, `${width}-${view.name}.png`) });
    }
    await page.close();
    return { width, height, lines };
  }));
  for (const { width, height, lines } of reports) {
    count += lines.length;
    console.log(`\n${width}×${height} : ${all.length} écrans, ${lines.length} problème(s)`);
    for (const l of lines) console.log(l);
  }
} finally {
  await browser.close();
  server.close();
}
process.exitCode = count ? 1 : 0;
