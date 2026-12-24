// Canaan launcher: title screen shown before the game (Windows launcher or any browser).
// It reads the game's saves and shares the game's audio preferences; it writes a save only when
// the player imports a file, once the game has replayed and accepted it.
import { actionForKey, actionForButton } from "../src/ui/input/bindings.js";
import { controls } from "../src/ui/input/controls.js";
import { GamepadReader } from "../src/ui/input/Gamepad.js";
import { ControlsPanel } from "../src/ui/input/ControlsPanel.js";
import { TUTORIAL_KEY } from "../src/ui/tutorial/steps.js";
import { PROFILES, describeSave, clearProfile, listArchives, archiveText, clearArchives, exportText, readExport, storeImport } from "../src/ui/v2/saveSlots.js";

const AUDIO_KEY = "canaan.audio.v1"; // shared with src/infrastructure/preferences.js
const LAUNCHER_KEY = "canaan.launcher.v1";
const SPEED_KEY = "canaan.animation-speed"; // read by src/ui/v2/V2App.js
const GAME_URL = "../?engine=v2";
const ASSETS = "../public/assets/";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const clamp01 = (value, fallback) => (Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : fallback);
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function readJson(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function writeJson(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode must not block the launcher */ }
}

// ---------- Preferences ----------
const prefs = {
  get audio() {
    const p = readJson(AUDIO_KEY) ?? {};
    return {
      muted: typeof p.muted === "boolean" ? p.muted : false,
      music: clamp01(p.music, 0.35),
      effects: clamp01(p.effects, 0.3),
    };
  },
  setAudio(patch) { writeJson(AUDIO_KEY, { ...this.audio, ...patch }); },
  get launcher() {
    const p = readJson(LAUNCHER_KEY) ?? {};
    return { fullscreen: typeof p.fullscreen === "boolean" ? p.fullscreen : true };
  },
  setLauncher(patch) { writeJson(LAUNCHER_KEY, { ...this.launcher, ...patch }); },
  get speed() {
    const value = Number(readJson(SPEED_KEY));
    return [1, 2, 4].includes(value) ? value : 1;
  },
  setSpeed(value) { writeJson(SPEED_KEY, value); },
  get guide() { return readJson(TUTORIAL_KEY)?.status ?? null; },
  replayGuide() { writeJson(TUTORIAL_KEY, { version: 1, status: "replay" }); },
};

// ---------- Audio ----------
const music = new Audio(ASSETS + "menu.wav");
music.loop = true;
music.preload = "auto";
music.volume = 0;
let fadeTimer = 0;
let musicWanted = false;

function fadeMusic(target, duration = 1200, then) {
  clearInterval(fadeTimer);
  const start = music.volume;
  const began = performance.now();
  fadeTimer = setInterval(() => {
    const t = Math.min(1, (performance.now() - began) / duration);
    music.volume = start + (target - start) * t;
    if (t >= 1) { clearInterval(fadeTimer); then?.(); }
  }, 30);
}
function startMusic() {
  const { muted, music: level } = prefs.audio;
  if (muted || document.hidden || document.body.classList.contains("in-game")) return;
  musicWanted = true;
  music.play().then(() => fadeMusic(level, 2200)).catch(() => {
    // Autoplay blocked (regular browser): start on the first gesture.
    const resume = () => { removeEventListener("pointerdown", resume, true); removeEventListener("keydown", resume, true); startMusic(); };
    addEventListener("pointerdown", resume, true);
    addEventListener("keydown", resume, true);
  });
}
function stopMusic(duration = 700) {
  musicWanted = false;
  fadeMusic(0, duration, () => music.pause());
}

const effects = {};
function sound(name, gain = 1) {
  const { muted, effects: level } = prefs.audio;
  if (muted || !level) return;
  const base = (effects[name] ??= new Audio(ASSETS + "audio/" + name + ".wav"));
  const voice = base.cloneNode();
  voice.volume = Math.min(1, level * gain);
  voice.play().catch(() => {});
}

// ---------- Title and menu ----------
function forgeTitle() {
  const holder = $(".brand-letters");
  holder.replaceChildren(...[...holder.textContent].map((char, i) => {
    const span = document.createElement("span");
    span.className = "letter";
    span.style.setProperty("--i", i);
    span.textContent = char;
    span.addEventListener("animationend", () => {
      // Let the parent glint sweep across the finished word.
      span.style.cssText = "opacity:1;transform:none;filter:none;animation:none;";
      if (i === holder.childElementCount - 1) holder.replaceChildren(holder.textContent);
    }, { once: true });
    return span;
  }));
}

let items = $$(".menu-item");
items.forEach((item, i) => item.style.setProperty("--i", i));
let current = 0;
// A row may carry a second, smaller action beside it (delete a profile): → reaches it, ← comes back.
const sideOf = (item) => item?.parentElement?.classList.contains("menu-row") ? item.parentElement.querySelector(".menu-side") : null;
function toSide(on) {
  const side = sideOf(items[current]);
  if (!side) return false;
  side.classList.toggle("is-current", on);
  items[current].classList.toggle("is-current", !on);
  (on ? side : items[current]).focus({ preventScroll: true });
  if (on) sound("select", 0.55);
  return true;
}
function select(index, { silent = false, focus = true } = {}) {
  $$(".menu-side.is-current").forEach((side) => side.classList.remove("is-current"));
  const next = (index + items.length) % items.length;
  if (next !== current && !silent) sound("select", 0.55);
  current = next;
  items.forEach((item, i) => item.classList.toggle("is-current", i === current));
  if (focus) items[current].focus({ preventScroll: true });
}
function bindItems() {
  items.forEach((item, i) => {
    item.style.setProperty("--i", i);
    item.addEventListener("pointerenter", () => select(i, { focus: false }));
    item.addEventListener("focus", () => select(i, { silent: true, focus: false }));
    item.addEventListener("click", () => {
      if (item.dataset.action) activate(item.dataset.action);
      else menuEntries[i]?.run();
    });
  });
}
bindItems();

function describeSaves() {
  const hint = $("[data-save-hint]");
  if (!hint) return;
  const busy = PROFILES.filter((p) => ["journey", "campaign"].some((m) => describeSave(p, m).status === "save"));
  hint.classList.toggle("has-save", busy.length > 0);
  hint.textContent = !busy.length ? "Forgez votre chemin."
    : busy.length === 1 ? `Une partie vous attend · profil ${busy[0]}`
    : `Des parties vous attendent · profils ${busy.join(", ")}`;
}

// ---------- Play: profile, then mode, then resume or start ----------
// The menu changes in place, under the same title: Jouer › Profil › Campagne or Voyage.
const MODES = {
  campaign: { name: "Campagne", the: "la campagne", explain: "Le récit complet en douze chapitres : un héros, des confrontations, une caravane qui progresse d’un chapitre à l’autre." },
  journey: { name: "Voyage", the: "le voyage", explain: "Une partie qui se suffit à elle-même : cinq régions jusqu’à Canaan, une caravane à choisir, rejouable à volonté." },
};
let menuEntries = [];
let menuBack = null;
const MAIN_MENU = $(".main-menu").innerHTML;
/**
 * @param {string|null} crumb where the player is (null: main menu)
 * @param {{ label: string, hint?: string, save?: string, run: () => void, big?: boolean }[]} entries
 * @param {(() => void)|null} back what Échap or "Retour" does
 */
function showMenu(crumb, entries, back, focusIndex = 0) {
  const nav = $(".main-menu");
  menuEntries = entries;
  menuBack = back;
  $("[data-crumb]").hidden = !crumb;
  $("[data-crumb]").textContent = crumb ?? "";
  nav.classList.add("is-sub");
  nav.replaceChildren(...entries.map((entry) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "menu-item" + (entry.big ? " menu-item--play" : "") + (entry.danger ? " menu-item--danger" : "");
    button.innerHTML = '<span class="menu-label"></span>';
    button.firstChild.textContent = entry.label;
    for (const [text, cls] of [[entry.hint, ""], [entry.save, " has-save"]]) {
      if (!text) continue;
      const hint = document.createElement("span");
      hint.className = "menu-hint" + cls;
      hint.textContent = text;
      button.append(hint);
    }
    if (!entry.side) return button;
    const row = document.createElement("div");
    row.className = "menu-row";
    const side = document.createElement("button");
    side.type = "button";
    side.className = "menu-side";
    side.textContent = entry.side.label;
    side.setAttribute("aria-label", `${entry.side.label} · ${entry.label}`);
    side.addEventListener("click", (e) => { e.stopPropagation(); entry.side.run(); });
    side.addEventListener("pointerenter", () => { select(entries.indexOf(entry), { focus: false }); toSide(true); });
    row.append(button, side);
    return row;
  }));
  items = $$(".menu-item", nav);
  bindItems();
  select(Math.min(focusIndex, items.length - 1), { silent: true });
}
function mainMenu(focusIndex = 0) {
  const nav = $(".main-menu");
  nav.classList.remove("is-sub");
  nav.innerHTML = MAIN_MENU;
  $("[data-crumb]").hidden = true;
  menuEntries = [];
  menuBack = null;
  items = $$(".menu-item", nav);
  bindItems();
  describeSaves();
  select(focusIndex, { silent: true });
}
const back = (label = "Retour") => ({ label, run: () => { sound("cancel", 0.5); menuBack?.(); } });

function profilesMenu(focus = 0) {
  showMenu("Jouer · choisissez un profil", [
    ...PROFILES.map((p) => {
      const lines = ["campaign", "journey"].map((m) => [m, describeSave(p, m)]).filter(([, d]) => d.status !== "empty");
      return {
        label: `Profil ${p}`,
        hint: lines.length ? "" : listArchives(p).length ? "Libre, avec d’anciennes sauvegardes conservées." : "Libre : commencez une campagne ou un voyage.",
        save: lines.map(([m, d]) => `${MODES[m].name} : ${d.text}`).join("\n"),
        run: () => { sound("unlock", 0.5); profileMenu(p); },
        // Deleting is chosen where the profile is chosen, then confirmed on its own screen.
        side: lines.length || listArchives(p).length ? { label: "Supprimer", run: () => { sound("cancel", 0.5); deleteMenu(p); } } : undefined,
      };
    }),
    back(),
  ], () => mainMenu(0), focus);
}
function profileMenu(profile, focus = 0) {
  const saves = { campaign: describeSave(profile, "campaign"), journey: describeSave(profile, "journey") };
  const entries = ["campaign", "journey"].map((mode) => ({
    label: MODES[mode].name,
    hint: MODES[mode].explain,
    save: saves[mode].status === "empty" ? "" : saves[mode].text,
    run: () => {
      sound("unlock", 0.5);
      if (saves[mode].status === "empty") play({ profile, mode, action: "new" });
      else modeMenu(profile, mode, saves[mode]);
    },
  }));
  entries.push({ label: "Importer une sauvegarde", hint: "Un fichier exporté depuis Canaan.", run: () => pickImport(profile) });
  const old = listArchives(profile).length;
  if (old) entries.push({ label: `Anciennes sauvegardes (${old})`, hint: "D’anciennes versions des règles : conservées, à exporter ou à effacer.", run: () => archivesMenu(profile) });
  entries.push(back());
  showMenu(`Profil ${profile}`, entries, () => profilesMenu(profile - 1), focus);
}
function modeMenu(profile, mode, save) {
  const entries = [];
  if (save.status === "save") entries.push({ label: `Reprendre ${MODES[mode].the}`, save: save.text, big: true, run: () => play({ profile, mode, action: "resume" }) });
  entries.push({
    label: mode === "campaign" ? "Nouvelle campagne" : "Nouveau voyage",
    hint: save.status === "save" ? "Remplace la partie en cours de ce profil." : save.status === "unreadable" ? save.text : "La partie terminée laisse la place.",
    run: () => save.status === "save" ? replaceMenu(profile, mode) : play({ profile, mode, action: "new", replace: true }),
  });
  entries.push({ label: "Exporter la sauvegarde", hint: "Un fichier à garder ou à emporter sur un autre ordinateur.", run: () => exportSave(profile, mode) });
  entries.push(back());
  showMenu(`Profil ${profile} · ${MODES[mode].name}`, entries, () => profileMenu(profile, mode === "campaign" ? 0 : 1));
}
function replaceMenu(profile, mode) {
  showMenu(`Profil ${profile} · ${MODES[mode].name} · nouvelle partie`, [
    { label: "Remplacer la partie", hint: "La partie en cours de ce profil sera perdue.", danger: true, run: () => play({ profile, mode, action: "new", replace: true }) },
    back("Annuler"),
  ], () => modeMenu(profile, mode, describeSave(profile, mode)), 1);
}
/** Games of older rules: this version cannot play them, but they can be taken out or erased. */
function archivesMenu(profile, focus = 0) {
  const list = listArchives(profile);
  showMenu(`Profil ${profile} · anciennes sauvegardes`, [
    ...list.map((a, i) => ({
      label: `Exporter : ${MODES[a.mode].name}`, hint: `Règles ${a.rules}. Se rejoue seulement avec la version du jeu qui l’a créée.`,
      run: () => { saveFile(archiveText(a), `canaan-${a.mode === "campaign" ? "campagne" : "voyage"}-profil-${profile}-${a.rules}.json`); select(i, { silent: true }); },
    })),
    { label: "Effacer les anciennes sauvegardes", danger: true, run: () => clearArchivesMenu(profile, list.length) },
    back(),
  ], () => profileMenu(profile, 3), focus);
}
function clearArchivesMenu(profile, count) {
  showMenu(`Profil ${profile} · effacer les anciennes sauvegardes`, [
    { label: "Effacer définitivement", hint: `${count} ancienne${count > 1 ? "s" : ""} sauvegarde${count > 1 ? "s" : ""}. Les parties en cours ne changent pas.`, danger: true,
      run: () => { clearArchives(profile); sound("cancel", 0.7); announce("Anciennes sauvegardes effacées."); profileMenu(profile); } },
    back("Annuler"),
  ], () => archivesMenu(profile), 1);
}
function deleteMenu(profile) {
  const old = listArchives(profile).length;
  showMenu(`Profil ${profile} · supprimer`, [
    { label: "Supprimer définitivement", hint: "Sa campagne et son voyage seront effacés" + (old ? `, ainsi que ses anciennes sauvegardes (${old})` : "") + ". Les autres profils ne changent pas.", danger: true,
      run: () => { clearProfile(profile); sound("cancel", 0.7); announce(`Profil ${profile} supprimé.`); profilesMenu(profile - 1); } },
    back("Annuler"),
  ], () => profilesMenu(profile - 1), 1);
}
/** Writes the save to a file, as it is stored. */
function exportSave(profile, mode) {
  saveFile(exportText(profile, mode), `canaan-${mode === "campaign" ? "campagne" : "voyage"}-profil-${profile}.json`);
}
function saveFile(text, name) {
  if (!text) return;
  sound("unlock", 0.5);
  const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  announce("Sauvegarde exportée.");
}
/** Asks for a file, checks it, then stores it; a game in progress is replaced only after a yes. */
function pickImport(profile) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.addEventListener("change", async () => {
    const file = input.files?.[0];
    if (!file) return;
    const found = readExport(await file.text().catch(() => ""));
    if (found.error) return importResult(profile, found.error);
    const current = describeSave(profile, found.mode);
    const store = () => {
      if (!storeImport(profile, found)) return importResult(profile, "Le navigateur n’a pas pu enregistrer cette sauvegarde. Rien n’a été changé.");
      sound("unlock", 0.7);
      announce(`Sauvegarde importée dans le profil ${profile}.`);
      const save = describeSave(profile, found.mode);
      modeMenu(profile, found.mode, save);
    };
    if (current.status === "empty") return store();
    showMenu(`Profil ${profile} · importer`, [
      { label: `Remplacer ${MODES[found.mode].the}`, hint: "La sauvegarde de ce profil sera remplacée par celle du fichier.", save: current.text, danger: true, run: store },
      back("Annuler"),
    ], () => profileMenu(profile, 2), 1);
  });
  input.click();
}
function importResult(profile, text) {
  sound("cancel", 0.6);
  announce(text);
  showMenu(`Profil ${profile} · importer`, [
    { label: "Choisir un autre fichier", hint: text, run: () => pickImport(profile) },
    back(),
  ], () => profileMenu(profile, 2), 1);
}
function announce(text) { $("[data-announcer]").textContent = text; }

async function showVersion() {
  try {
    const response = await fetch("../package.json", { cache: "no-store" });
    const { version } = await response.json();
    if (!version) return;
    $("[data-version]").textContent = "Version " + version;
    $("[data-version-long]").textContent = "Version " + version + " — version testeurs";
  } catch { /* the version is decorative */ }
}

// ---------- Panels ----------
let openPanel = null;
let lastFocus = null;
function showPanel(id) {
  const panel = $("#panel-" + id);
  lastFocus = document.activeElement;
  openPanel = panel;
  panel.hidden = false;
  document.body.classList.add("panel-open");
  $("#launcher").inert = true;
  sound("unlock", 0.5);
  if (id === "options") { syncOptions(); showTab(currentTab, { focus: true }); }
  else (panel.querySelector("input, button") ?? panel).focus();
}
function closePanel() {
  if (!openPanel) return;
  if (remap.capturing) { remap.stopCapture(); return; } // the key only ends the capture
  dropControlsPanel();
  openPanel.hidden = true;
  openPanel = null;
  document.body.classList.remove("panel-open");
  $("#launcher").inert = false;
  sound("cancel", 0.5);
  (lastFocus ?? items[current]).focus({ preventScroll: true });
}
$$("[data-close]").forEach((button) => button.addEventListener("click", closePanel));
$$(".panel").forEach((panel) => panel.addEventListener("pointerdown", (e) => { if (e.target === panel) closePanel(); }));

// ---------- Options: tabs ----------
const TABS = $$('[role="tab"]');
let currentTab = "display";
function showTab(id, { focus = false } = {}) {
  currentTab = id;
  for (const tab of TABS) {
    const on = tab.dataset.tab === id;
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
    $("#" + tab.getAttribute("aria-controls")).hidden = !on;
  }
  if (id === "controls") mountControlsPanel(); else dropControlsPanel();
  if (focus) TABS.find((t) => t.dataset.tab === id).focus({ preventScroll: true });
}
function stepTab(delta) {
  const index = TABS.findIndex((t) => t.dataset.tab === currentTab);
  const next = TABS[(index + delta + TABS.length) % TABS.length];
  sound("select", 0.55);
  showTab(next.dataset.tab, { focus: true });
}
TABS.forEach((tab) => tab.addEventListener("click", () => { if (tab.dataset.tab !== currentTab) sound("select", 0.55); showTab(tab.dataset.tab, { focus: true }); }));

// ---------- Options: controls (same panel as the game's Paramètres › Contrôles) ----------
// Remapping takes the next key or gamepad button before anything else sees it.
const remap = {
  capturing: null,
  release: null,
  capture(kind, done) {
    this.stopCapture();
    this.capturing = { kind, done };
    if (kind === "pad")
      this.release = pad.captureNext((button, gamepad) => { this.capturing = null; this.release = null; controls.setPad(gamepad); done(button); });
  },
  stopCapture() {
    this.release?.();
    this.release = null;
    this.capturing = null;
  },
};
addEventListener("keydown", (e) => {
  if (!remap.capturing || e.repeat) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const { kind, done } = remap.capturing;
  remap.stopCapture();
  done(kind === "key" ? e.code : undefined);
}, true);
let controlsPanel = null;
function mountControlsPanel() {
  if (controlsPanel) return;
  controlsPanel = ControlsPanel(remap, closePanel);
  $("#tabpanel-controls").append(controlsPanel);
}
function dropControlsPanel() {
  remap.stopCapture();
  controlsPanel?.remove(); // the panel lets go of its listeners once detached
  controlsPanel = null;
}

function syncOptions() {
  const audio = prefs.audio;
  $('[data-option="fullscreen"]').checked = prefs.launcher.fullscreen;
  $('[data-option="music"]').checked = !audio.muted;
  $('[data-option="volume"]').value = Math.round(audio.music * 100);
  $("[data-volume-output]").textContent = Math.round(audio.music * 100) + " %";
  $('[data-option="effects"]').value = Math.round(audio.effects * 100);
  $("[data-effects-output]").textContent = Math.round(audio.effects * 100) + " %";
  $('[data-option="speed"]').value = String(prefs.speed);
  $("[data-guide-status]").textContent = prefs.guide === "replay"
    ? "Le guide s’ouvrira dans votre prochaine partie."
    : "Les bulles qui présentent le plateau, la main et la fin du tour.";
  const toggle = $("[data-sound]");
  toggle.setAttribute("aria-pressed", String(!audio.muted));
  toggle.title = audio.muted ? "Activer la musique" : "Couper la musique";
}
function setMuted(muted) {
  prefs.setAudio({ muted });
  syncOptions();
  if (muted) stopMusic(400); else startMusic();
}
$('[data-option="fullscreen"]').addEventListener("change", (e) => {
  prefs.setLauncher({ fullscreen: e.target.checked });
  // Applied at once (the tick is a user gesture).
  if (e.target.checked) enterFullscreen();
  else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
});
// The preference follows the window, in the menu and in the game (F11, holding Escape…):
// Canaan reopens the way it was left. Closing the window also leaves full screen; that
// last change is ignored.
let closing = false;
addEventListener("pagehide", () => { closing = true; });
addEventListener("beforeunload", () => { closing = true; });
let fullscreenWrite = 0;
document.addEventListener("fullscreenchange", () => {
  clearTimeout(fullscreenWrite);
  fullscreenWrite = setTimeout(() => {
    const on = Boolean(document.fullscreenElement);
    if (closing || prefs.launcher.fullscreen === on) return;
    prefs.setLauncher({ fullscreen: on });
    syncOptions();
  }, 400);
});
$('[data-option="music"]').addEventListener("change", (e) => setMuted(!e.target.checked));
$('[data-option="volume"]').addEventListener("input", (e) => {
  const level = Number(e.target.value) / 100;
  prefs.setAudio({ music: level });
  $("[data-volume-output]").textContent = e.target.value + " %";
  if (musicWanted) { clearInterval(fadeTimer); music.volume = level; }
});
$('[data-option="effects"]').addEventListener("input", (e) => {
  prefs.setAudio({ effects: Number(e.target.value) / 100 });
  $("[data-effects-output]").textContent = e.target.value + " %";
});
$('[data-option="effects"]').addEventListener("change", () => sound("science"));
$("[data-preview]").addEventListener("click", () => sound("science"));
$('[data-option="speed"]').addEventListener("change", (e) => prefs.setSpeed(Number(e.target.value)));
$("[data-guide]").addEventListener("click", () => { prefs.replayGuide(); syncOptions(); sound("unlock", 0.6); });
$("[data-sound]").addEventListener("click", () => setMuted(!prefs.audio.muted));

// ---------- Actions ----------
let leaving = false;
function activate(action) {
  if (leaving) return;
  if (action === "play") { sound("unlock", 0.5); return profilesMenu(); }
  if (action === "quit") return quit();
  showPanel(action);
}

function enterFullscreen() {
  const root = document.documentElement;
  if (!prefs.launcher.fullscreen || document.fullscreenElement || !root.requestFullscreen) return;
  // Must run inside the click/keypress. Escape stays available to the game:
  // holding Escape still leaves full screen, as the browser announces.
  root.requestFullscreen({ navigationUI: "hide" })
    .then(() => navigator.keyboard?.lock?.(["Escape"]))
    .catch(() => {});
}

// ---------- Scale of the game ----------
// The board is drawn for about 960 px of height. On a large screen at 100 % (3440 × 1440…)
// it would stay small, lost in the middle: the frame shows it enlarged instead, as the
// browser zoom would, and the game inside keeps one consistent size.
const GAME_HEIGHT = 960;
const GAME_MIN_WIDTH = 1280;
function gameScale() {
  return Math.max(1, Math.min(innerHeight / GAME_HEIGHT, innerWidth / GAME_MIN_WIDTH));
}
function fitFrame(frame) {
  const scale = gameScale();
  Object.assign(frame.style, scale > 1.02
    ? { width: innerWidth / scale + "px", height: innerHeight / scale + "px", transform: `scale(${scale})` }
    : { width: "", height: "", transform: "" });
}

/** Opens the game straight into a mode of a profile ({ profile, mode, action: "resume"|"new", replace }). */
function play({ profile, mode, action, replace = false }) {
  leaving = true;
  enterFullscreen();
  // The window keeps its size: the home screen already opens on the whole working area
  // (Canaan.ps1), so starting a game does not make it jump.
  sound("unlock", 0.9);
  stopMusic(900);
  document.body.classList.add("is-leaving");
  const frame = document.createElement("iframe");
  frame.className = "game-frame";
  frame.title = "Canaan — Le bronze et le sel";
  frame.allow = "autoplay; fullscreen; gamepad";
  fitFrame(frame);
  addEventListener("resize", () => fitFrame(frame));
  frame.addEventListener("load", () => {
    setTimeout(() => {
      document.body.classList.add("in-game");
      document.body.classList.remove("is-leaving");
      frame.classList.add("is-ready");
      frame.focus();
      frame.contentWindow?.focus();
      document.title = "Canaan — Le bronze et le sel";
    }, 650);
  }, { once: true });
  const url = `${GAME_URL}&profile=${profile}&mode=${mode}&action=${action}${replace ? "&replace=1" : ""}`;
  setTimeout(() => { frame.src = url; document.body.append(frame); }, 450);
  lastPlayed = { profile, mode };
}

/** Back from the game (its "Menu" buttons): the same menu, on the profile just played. */
let lastPlayed = null;
function home() {
  const frame = $(".game-frame");
  document.body.classList.add("is-leaving");
  setTimeout(() => {
    frame?.remove();
    document.body.classList.remove("in-game");
    document.title = "Canaan — Le bronze et le sel";
    leaving = false;
    if (lastPlayed) profileMenu(lastPlayed.profile, lastPlayed.mode === "campaign" ? 0 : 1);
    else mainMenu();
    requestAnimationFrame(() => document.body.classList.remove("is-leaving"));
    startMusic();
  }, 700);
}

function quit() {
  leaving = true;
  closing = true;
  stopMusic(600);
  document.body.classList.add("is-leaving");
  setTimeout(() => {
    window.close();
    // Browsers refuse to close a tab they did not open by script.
    setTimeout(() => { $(".farewell").hidden = false; }, 250);
  }, 750);
}

// The game's title screen (src/ui/v2/TitleStage.js) offers "Quitter" through this hook.
// The game's own Paramètres switch full screen through the launcher, which owns the window
// and remembers the choice (same preference as the Options tick).
const fullscreen = Object.freeze({
  get: () => Boolean(document.fullscreenElement),
  set(on) {
    prefs.setLauncher({ fullscreen: on });
    syncOptions();
    if (on) enterFullscreen();
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  },
});
window.canaanLauncher = Object.freeze({ quit, home, fullscreen });

// ---------- Keyboard and gamepad (same bindings as the game: Paramètres › Contrôles) ----------
const active = () => !document.body.classList.contains("in-game") && !leaving;
const DIRECTION_BUTTONS = { 12: "up", 13: "down", 14: "left", 15: "right" };

/** Focusable controls of the open panel, in reading order. */
function panelControls() {
  return [...openPanel.querySelectorAll("input, button, select")].filter((el) => !el.disabled && el.getClientRects().length);
}
function act(action, source) {
  if (openPanel) {
    const list = panelControls();
    const index = list.indexOf(document.activeElement);
    const el = list[index];
    const side = action === "left" ? -1 : action === "right" ? 1 : 0;
    if (action === "cancel") closePanel();
    else if (action === "prevZone" || action === "nextZone") { if (openPanel.id === "panel-options") stepTab(action === "nextZone" ? 1 : -1); }
    else if (action === "up" || action === "down") (list[index + (action === "down" ? 1 : -1)] ?? list[action === "down" ? 0 : list.length - 1])?.focus();
    else if (side && el?.getAttribute("role") === "tab") stepTab(side);
    else if (side && el?.type === "range" && source === "gamepad") {
      el.value = String(Number(el.value) + side * 5);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (side && el?.tagName === "SELECT" && source === "gamepad") {
      el.selectedIndex = Math.max(0, Math.min(el.options.length - 1, el.selectedIndex + side));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (side) {
      // Elsewhere, left and right move along the row (the controls table) or the list.
      (list[index + side] ?? el)?.focus();
    } else if (action === "confirm" && source === "gamepad") (el ?? list[0])?.click();
    return;
  }
  const onSide = document.activeElement?.classList.contains("menu-side");
  if (action === "right" && !onSide && toSide(true)) return;
  if (action === "left" && onSide) { toSide(false); return; }
  if (action === "down" || action === "right") select(current + 1);
  else if (action === "up" || action === "left") select(current - 1);
  else if (action === "confirm") (onSide ? document.activeElement : items[current]).click();
  else if (action === "cancel" && menuBack) { sound("cancel", 0.5); menuBack(); }
  else if (action === "menu") activate("options");
}

addEventListener("keydown", (e) => {
  if (!active() || e.ctrlKey || e.altKey || e.metaKey) return;
  if (e.key === "Home" || e.key === "End") { e.preventDefault(); select(e.key === "Home" ? 0 : items.length - 1); return; }
  const action = actionForKey(controls.bindings, e.code)
    ?? { ArrowDown: "down", ArrowUp: "up", Escape: "cancel" }[e.code] ?? null;
  if (!action) return;
  controls.setMode("keyboard");
  // Native keys keep their meaning on the focused control (Space ticks a box, arrows move a slider).
  const native = e.target.closest?.("button, input, select");
  if (e.code === "Space" && native && ["confirm", "endTurn"].includes(action)) return;
  if (action === "confirm" && e.code === "Enter" && native) {
    // Browsers leave a box as it is on Enter; here Enter validates everywhere.
    if (native.matches('input[type="checkbox"]')) { e.preventDefault(); native.click(); }
    return;
  }
  // Arrows keep their meaning on sliders and lists; on the tabs they change tab.
  if (openPanel && (action === "left" || action === "right") && (native?.matches("input, select") || !native)) return;
  if (action === "cancel" && !openPanel && !menuBack) return;
  e.preventDefault();
  act(action, "keyboard");
});
addEventListener("pointermove", (e) => { if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) controls.setMode("mouse"); }, { passive: true });

const pad = new GamepadReader((button) => {
  controls.setMode("gamepad");
  const action = actionForButton(controls.bindings, button) ?? DIRECTION_BUTTONS[button];
  if (action) act(action, "gamepad");
}, { isActive: active, onConnect: (gamepad) => controls.setPad(gamepad) });
addEventListener("pagehide", () => pad.destroy());

/** Footer reminder, in the player's own keys or buttons. */
function renderKeys() {
  const keys = $(".keys");
  const text = controls.text("{move} choisir · {confirm} valider", controls.mode === "gamepad" ? "gamepad" : "keyboard");
  if (keys.dataset.text !== text) keys.dataset.text = keys.textContent = text;
}
controls.subscribe(renderKeys);

document.addEventListener("visibilitychange", () => {
  if (document.hidden) { if (musicWanted) music.pause(); }
  else if (musicWanted) music.play().catch(() => {});
});

// ---------- Floating dust over the valley ----------
function dust() {
  const canvas = $(".stage-dust");
  const ctx = canvas.getContext("2d");
  let motes = [];
  let width = 0, height = 0, ratio = 1, frame = 0;
  const resize = () => {
    ratio = Math.min(2, devicePixelRatio || 1);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.round(Math.min(90, (width * height) / 16000));
    motes = Array.from({ length: count }, () => spawn(true));
  };
  const spawn = (anywhere) => ({
    x: Math.random() * width,
    y: anywhere ? Math.random() * height : height + 10,
    r: 0.6 + Math.random() * 1.9,
    vx: 0.05 + Math.random() * 0.22,
    vy: -(0.08 + Math.random() * 0.3),
    phase: Math.random() * Math.PI * 2,
    glow: 0.25 + Math.random() * 0.55,
  });
  const draw = (time) => {
    frame = requestAnimationFrame(draw);
    if (document.hidden || document.body.classList.contains("in-game")) return;
    ctx.clearRect(0, 0, width, height);
    for (const m of motes) {
      m.x += m.vx + Math.sin(time / 2400 + m.phase) * 0.12;
      m.y += m.vy;
      if (m.y < -10 || m.x > width + 10) Object.assign(m, spawn(false));
      const alpha = m.glow * (0.55 + 0.45 * Math.sin(time / 900 + m.phase));
      const g = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4);
      g.addColorStop(0, `rgba(255, 228, 170, ${alpha})`);
      g.addColorStop(1, "rgba(255, 228, 170, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  };
  resize();
  addEventListener("resize", resize);
  if (!reducedMotion) frame = requestAnimationFrame(draw);
  return () => cancelAnimationFrame(frame);
}

// ---------- Start ----------
async function boot() {
  // Reopens in full screen when Canaan was left that way. The Windows launcher allows
  // it for Canaan's own window; a regular browser refuses without a click, silently.
  if (prefs.launcher.fullscreen) enterFullscreen();
  showTab(currentTab);
  forgeTitle();
  describeSaves();
  syncOptions();
  showVersion();
  dust();
  const art = new Image();
  art.src = ASSETS + "salines.png";
  await Promise.race([art.decode().catch(() => {}), new Promise((r) => setTimeout(r, 1500))]);
  await document.fonts?.ready;
  document.body.classList.remove("is-loading");
  select(0, { silent: true, focus: true });
  renderKeys();
  startMusic();
}
boot();
