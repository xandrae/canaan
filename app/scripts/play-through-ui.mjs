// Plays a whole game in Chromium, by real clicks only, from the title to the end screen.
//   node scripts/play-through-ui.mjs [--mode journey|campaign] [--size 1366x768] [--shots folder]
//     [--input mouse|keyboard|gamepad] [--regions 1]
// --input: every move goes through the cursor (arrows, or a simulated pad) and its Valider action;
// the check also fails when the cursor is lost after a screen or cannot reach a button.
// --regions: stops after that many regions or chapters, for a shorter check.
// A second session, here in Node, decides the moves; at the end both journals must be the same.
// Needs Playwright. Fails on any page error, refused move or screen that no longer answers.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { serve } from "./lib/serve-for-checks.mjs";
import { createCursor } from "./lib/cursor-driver.mjs";
import { nextCommand } from "./lib/playthrough.mjs";
import { JourneySession } from "../src/application/v2/JourneySession.js";
import { CampaignSession } from "../src/application/v2/CampaignSession.js";
import { healOffer } from "../src/ui/v2/HealChoices.js";
import { omenOffer } from "../src/ui/v2/OmenChoices.js";
import { choiceCard } from "../src/ui/v2/CardChoices.js";
import { isGlobalPower } from "../src/ui/v2/dragTargets.js";
import { findCard } from "../src/domain/v2/zones.js";

const { chromium } = createRequire(import.meta.url)("playwright");
const arg = (name, fallback) => { const i = process.argv.indexOf("--" + name); return i < 0 ? fallback : process.argv[i + 1]; };
const mode = arg("mode", "journey");
const [width, height] = arg("size", "1366x768").split("x").map(Number);
const shots = arg("shots");
if (shots) fs.mkdirSync(shots, { recursive: true });
const input = arg("input", "mouse");
const regions = Number(arg("regions", 99));
const KEY = `canaan.v2.${mode}-save`;
const options = { seed: 42, difficulty: "hard", banner: "builders", ...(mode === "campaign" ? { heroId: "elem" } : {}) };
const mirror = mode === "campaign" ? new CampaignSession(options) : new JourneySession(options);

const server = await serve();
const browser = await chromium.launch();
const started = Date.now(), problems = [];
let step = 0;
const page = await browser.newPage({ viewport: { width, height }, hasTouch: width < 700, reducedMotion: "reduce" });
page.setDefaultTimeout(Number(arg("timeout", 15000)));
page.on("pageerror", (e) => problems.push("erreur de page : " + e.message));
page.on("console", (m) => m.type() === "error" && problems.push("console : " + m.text()));
page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));

const cursor = input === "mouse" ? null : createCursor(page, input);
const click = (selector) => cursor ? cursor.activate(selector) : page.locator(selector).first().click();
const id = (name) => `[id="${name}"]`;
/** Sends to the mirror the decisions that one screen of the game gives in a row. */
function sendRow(ids, sameKind) {
  for (const optionId of ids) {
    const s = mirror.getState();
    if (s.phase !== "awaiting-choice" || !sameKind(s, s.decision) || !s.decision.options.some((o) => o.id === optionId)) return;
    send({ type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId });
  }
}
function send(command) {
  const { error } = mirror.send(command);
  assert.equal(error, null, JSON.stringify(command));
}

/** Every point of care: the hero first, then the most wounded. */
async function shareCare(s, offer) {
  const hero = s.campaign?.heroes.cardIds[0];
  const order = [...offer.members].sort((a, b) => (b.id === hero) - (a.id === hero) || a.card.hp - b.card.hp);
  const given = new Map(offer.members.map((m) => [m.id, 0]));
  for (let left = offer.remaining; left > 0; left--) {
    const m = order.find((x) => given.get(x.id) < x.most);
    if (!m) break;
    given.set(m.id, given.get(m.id) + 1);
    await click(`[data-heal="${m.id}"] .heal-plus`);
  }
  await click(".heal-give");
  sendRow([...offer.members.flatMap((m) => Array(given.get(m.id)).fill(m.id)), "skip"], healOffer);
}
async function orderOmens(offer) {
  for (const card of offer.cards) if (await page.locator(`.omen-pool [data-omen="${card.id}"]`).count()) await click(`.omen-pool [data-omen="${card.id}"]`);
  await click(".omen-give");
  sendRow(offer.cards.slice(0, -1).map((c) => c.id), omenOffer);
}
/** The clicks of a player for one command. */
async function play(s, command) {
  if (command.type === "CHOOSE_DECISION" && healOffer(s, s.decision)) return shareCare(s, healOffer(s, s.decision));
  if (command.type === "CHOOSE_DECISION" && omenOffer(s, s.decision)) return orderOmens(omenOffer(s, s.decision));
  switch (command.type) {
    case "ASSIGN":
    case "PLAY_POWER":
      if (isGlobalPower(findCard(s, command.cardId).card) && !cursor) await page.locator(id("v2-card-" + command.cardId)).dblclick();
      else {
        await click(id("v2-card-" + command.cardId));
        if (isGlobalPower(findCard(s, command.cardId).card)) break;
        if (cursor) { await click(id("objective-" + command.objectiveId) + " .objective-target"); break; }
        // The whole place takes the card: aim near its edge, not at the centre, below its name if needed.
        const target = page.locator(id("objective-" + command.objectiveId) + " .objective-target");
        await target.scrollIntoViewIfNeeded();
        const y = await target.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return [40, 60, 80, 100].find((y) => document.elementFromPoint(r.left + 14, r.top + y) === el) ?? 40;
        });
        await target.click({ position: { x: 14, y } });
      }
      break;
    case "PAY_OBJECTIVE": await click(id("objective-" + command.objectiveId) + " [data-pay]"); break;
    case "END_TURN": await (cursor ? cursor.press("endTurn") : click(".end-turn")); break;
    case "CHOOSE_DECISION": {
      const option = s.decision.options.find((o) => o.id === command.optionId), card = choiceCard(s, option);
      const tactical = s.decision.options.some((o) => o.approach || o.domain || o.objectivePreview);
      if (card && !tactical) {
        // A promotion offers the same member twice: the place in the fan tells which gain is taken.
        const rank = s.decision.options.filter((o) => choiceCard(s, o)).indexOf(option);
        const seat = page.locator("dialog[open] .draft-fan > button").nth(rank);
        await seat.waitFor();
        if (cursor) { await click(`dialog[open] .draft-fan > button:nth-of-type(${rank + 1})`); break; }
        await seat.click();
        if (await page.locator(".draft-take").isEnabled().catch(() => false)) await click(".draft-take");
      } else await click(`dialog [data-option="${option.id}"]`);
      break;
    }
    case "CAMP_HEAL":
      while (!(await page.locator(`.camp-member[data-card-id="${command.cardId}"]`).count())) await click(".camp-pagination [data-next]");
      await click(`.camp-member[data-card-id="${command.cardId}"]`);
      break;
    case "CAMP_ACTIVITY": await click(`[data-activity="${command.activity}"]`); break;
    case "LEAVE_CAMP": await click("[data-leave]"); break;
    case "CHOOSE_ROUTE":
      await click(`[data-region="${command.regionId}"]`);
      await click(`[data-route-card="${command.regionId}"] [data-choose]`);
      break;
    case "CHOOSE_CONFRONTATION": {
      const site = `[data-confrontation="${command.chapterId}"]`;
      if (!(await page.locator(site + " [data-choose-confrontation]").isVisible())) await click(site + " .confrontation-toggle");
      await click(site + " [data-choose-confrontation]");
      break;
    }
    default: throw new Error("Commande non prévue : " + command.type);
  }
  send(command);
}
/** Waits until the page has stored as many commands as the mirror, and is ready for the next one. */
async function settle() {
  const count = mirror.exportSave().commands.length;
  await page.waitForFunction(([key, n]) => JSON.parse(localStorage.getItem(key) ?? "{}").commands?.length >= n, [KEY, count]);
  const stored = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).commands, KEY);
  assert.deepEqual(stored, mirror.exportSave().commands, "Le journal du navigateur diffère des coups joués");
  await page.waitForFunction(() => {
    const shell = document.querySelector(".v2-shell");
    return !shell || shell.dataset.resolving === "false";
  }, null, { timeout: 40000 });
  if (cursor) problems.push(...await cursor.check());
  const notice = await page.locator(".v2-notice").allTextContents();
  if (notice.length) problems.push("avis : " + notice.join(" "));
}

let region = "", reached = 0, stopped = false;
try {
  await page.addInitScript(() => localStorage.setItem("canaan.animation-speed", "4"));
  await page.goto(server.url + "/?engine=v2");
  if (mode === "campaign") { await click("[data-campaign]"); await click("[data-new]"); } else await click("[data-start]");
  await page.locator("[data-seed]").evaluate((el) => { for (let d = el.closest("details"); d; d = d.parentElement.closest("details")) d.open = true; });
  await page.locator("[data-seed]").fill(String(options.seed));
  await click(".caravan-select-footer .primary-button");
  if (mode === "campaign") { await click(`[data-hero-choice="${options.heroId}"]`); await click("[data-hero-depart]"); } else await click("[data-prologue-start]");
  for (;; step++) {
    await settle();
    const s = mirror.getState();
    const guide = page.locator(".tutorial-skip"), briefing = page.locator(".campaign-briefing footer button");
    if (await briefing.isVisible()) { await (cursor ? cursor.activate(".campaign-briefing footer button") : briefing.click()); await briefing.waitFor({ state: "hidden" }); }
    if (s.phase === "playing" && await guide.isVisible()) await (cursor ? cursor.activate(".tutorial-skip") : guide.click());
    if (s.region.id !== region) {
      if (++reached > regions) { stopped = true; break; }
      region = s.region.id;
      console.log(`${mode} ${width}×${height} · ${region} · coup ${step} · ${Math.round((Date.now() - started) / 1000)} s`);
      if (shots) await page.screenshot({ path: path.join(shots, `${mode}-${width}-${region}.png`) });
    }
    const command = nextCommand(mirror, { route: ["marsh", "oasis"] });
    if (!command) break;
    await play(s, command);
    if (problems.length) break;
  }
  if (stopped && !problems.length) console.log(`${mode} ${width}×${height} · ${input} · ${regions} région(s) jouée(s), arrêt demandé · ${step} coups`);
  else if (!problems.length) {
    const saved = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), KEY);
    assert.deepEqual(saved.options, mirror.exportSave().options);
    await page.locator("main h1").first().waitFor();
    console.log(`${mode} ${width}×${height} · ${mirror.getState().phase} · ${saved.commands.length} commandes · écran « ${(await page.locator("main h1").first().textContent()).trim()} »`);
    if (shots) await page.screenshot({ path: path.join(shots, `${mode}-${width}-fin.png`), fullPage: true });
  }
} catch (error) {
  problems.push(`coup ${step} (${region}) : ${error.message}`);
  if (shots) await page.screenshot({ path: path.join(shots, `${mode}-${width}-erreur.png`) });
} finally {
  await browser.close();
  server.close();
}
for (const p of problems) console.log("PROBLÈME " + p);
process.exitCode = problems.length ? 1 : 0;
