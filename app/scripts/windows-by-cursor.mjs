// Opens and closes the windows of the game without a mouse, with the keyboard then with a simulated
// gamepad: the cursor must come back where it was, and the rules must be readable to their last line.
//   node scripts/windows-by-cursor.mjs [--size 1366x768]
// Needs Playwright. Ends with an error code when something fails.
import { createRequire } from "node:module";
import { serve } from "./lib/serve-for-checks.mjs";
import { createCursor } from "./lib/cursor-driver.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const at = process.argv.indexOf("--size");
const [width, height] = (at < 0 ? "1366x768" : process.argv[at + 1]).split("x").map(Number);
const server = await serve();
const browser = await chromium.launch();
let failures = 0;

async function visit(kind) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: "reduce" });
  page.setDefaultTimeout(8000);
  const expect = (ok, text) => { if (!ok) failures++; console.log(`${kind} · ${ok ? "ok" : "ÉCHEC"} · ${text}`); };
  page.on("pageerror", (e) => expect(false, "erreur de page : " + e.message));
  const cursor = createCursor(page, kind);
  await cursor.ready;
  await page.addInitScript(() => localStorage.setItem("canaan.tutorial.v1", JSON.stringify({ version: 1, status: "done" })));
  const focused = () => page.evaluate(() => { const e = document.activeElement; return (e.id || e.closest(".objective")?.id || "") + "|" + (e.getAttribute("aria-label") ?? e.textContent).trim(); });
  const opened = () => page.locator("dialog[open]").count();
  /** Opens a window, closes it with Annuler, and expects the cursor back on the same button. */
  async function roundTrip(name, open, inside) {
    await open();
    await page.locator("dialog[open]").waitFor();
    await page.waitForTimeout(80);
    await inside?.();
    await cursor.press("cancel");
    await page.waitForTimeout(120);
    expect(!(await opened()) && !(await cursor.check()).length, `${name} : se ferme et rend le curseur (${(await focused()).slice(0, 50)})`);
  }
  try {
    await page.goto(server.url + "/?engine=v2");
    await cursor.activate("[data-campaign]");
    await cursor.activate("[data-new]");
    // Narrow screens show one caravan at a time, behind tabs.
    const tab = '[data-caravan-tab="watchers"]';
    await page.locator("[data-depart]").waitFor();
    await cursor.activate(await page.locator(tab).isVisible() ? tab : 'input[value="watchers"]');
    expect(await page.locator('input[value="watchers"]').isChecked(), "une caravane se choisit");
    await roundTrip("options", () => cursor.activate("[data-settings]"), async () => {
      const box = page.locator("[data-sound]"), before = await box.isChecked();
      await cursor.activate("[data-sound]");
      expect((await box.isChecked()) !== before, "une case se coche");
    });
    await cursor.activate(".caravan-select-footer .primary-button");
    await cursor.activate('[data-hero-choice="eshara"]');
    await cursor.activate("[data-hero-depart]");
    await cursor.activate(".campaign-briefing footer button");
    await page.locator("dialog[open]").waitFor({ state: "hidden" });
    await page.waitForTimeout(200);
    const card = await focused();
    await roundTrip("fiche d’un membre", () => cursor.press("details"));
    expect(card === await focused(), "le curseur retrouve la même carte");
    // The board is above the hand, or on its left on a phone held sideways.
    const toBoard = height < 500 ? "left" : "up";
    for (let i = 0; i < 6 && !(await page.evaluate(() => document.activeElement.closest(".objective"))); i++) await cursor.press(toBoard);
    const place = await focused();
    await roundTrip("fiche d’un lieu", () => cursor.press("details"));
    expect(place === await focused(), "le curseur retrouve le même lieu");
    await roundTrip("règles", async () => { await cursor.press("menu"); await cursor.press("confirm"); }, async () => {
      const seen = () => page.evaluate(() => {
        const body = document.querySelector("dialog[open] .v2-detail-body");
        return { tall: body.clientHeight, first: body.querySelector("li").getBoundingClientRect().height, left: body.scrollHeight - body.clientHeight - body.scrollTop };
      });
      expect((await seen()).tall > 100 && (await seen()).first > 10, "le texte des règles est affiché");
      for (let i = 0; i < 60 && (await seen()).left > 2; i++) await cursor.press("down");
      expect((await seen()).left <= 2, "les règles défilent jusqu’à la dernière ligne");
    });
    for (const zone of ["deck", "discard"]) await roundTrip("pile " + zone, () => cursor.activate(`[data-zone="${zone}"]`));
    await roundTrip("journal", () => cursor.activate("[data-log]"));
    await roundTrip("trajet", () => cursor.activate("[data-route]"));
    await roundTrip("héros", () => cursor.activate("[data-hero-talent]"));
    await cursor.activate("[data-hero-talent]");
    await cursor.activate("[data-hero-activate]");
    await page.locator(".hero-chip.is-used").waitFor();
    expect(true, "le pouvoir actif du héros s’utilise");
  } catch (error) { expect(false, error.message.split("\n").slice(0, 3).join(" ")); }
  await page.close();
}
await Promise.all(["keyboard", "gamepad"].map(visit));
await browser.close();
server.close();
process.exitCode = failures ? 1 : 0;
