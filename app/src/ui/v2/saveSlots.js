// Three player profiles, each with its own voyage and its own campaign.
// Profile 1 keeps the historical keys, so saves made before profiles existed stay
// where they were (no conversion); profiles 2 and 3 add a suffix.
import { JourneySession } from "../../application/v2/JourneySession.js";
import { CampaignSession } from "../../application/v2/CampaignSession.js";
import { getCaravan } from "../../content/v2/caravans.js";
import { DIFFICULTIES } from "../../content/v2/difficulties.js";
import { JOURNEY_STAGES } from "../../content/v2/journey.js";
import { CAMPAIGN_REGIONS, campaignPlayableCount } from "../../content/v2/campaign.js";
import { regionName } from "./names.js";
import { RegionSaveStore } from "../../infrastructure/RegionSaveStore.js";
import { CampaignSaveStore } from "../../infrastructure/CampaignSaveStore.js";

export const PROFILES = [1, 2, 3];
const BASE = { journey: "canaan.v2.journey-save", campaign: "canaan.v2.campaign-save" };

/** Validated profile number (1 when missing or unknown). */
export function profileNumber(value) {
  const n = Number(value);
  return PROFILES.includes(n) ? n : 1;
}
/** Storage key of a profile's save for a mode ("journey" or "campaign"). */
export function saveKey(profile, mode) {
  const n = profileNumber(profile);
  return n === 1 ? BASE[mode] : `${BASE[mode]}.p${n}`;
}

const JOURNEY_LIVE = ["playing", "awaiting-choice", "camp", "route-choice"];
const PHASES = {
  playing: null, "awaiting-choice": "Choix en attente", camp: "Halte", "route-choice": "Choix de route",
  "confrontation-choice": "Destination à choisir", lost: "Chapitre à réessayer", "campaign-complete": "Campagne terminée", won: "Voyage terminé",
};

/**
 * What a profile holds for a mode, read from storage.
 * @returns {{ status: "empty"|"save"|"finished"|"unreadable", text: string }}
 */
export function describeSave(profile, mode, storage = globalThis.localStorage) {
  let text;
  try { text = storage.getItem(saveKey(profile, mode)); } catch { return { status: "unreadable", text: "Sauvegarde inaccessible." }; }
  if (!text) return { status: "empty", text: "" };
  try {
    const save = JSON.parse(text);
    if (mode === "campaign") {
      const state = new CampaignSession().restore(save);
      const phase = state.phase === "playing" ? `Tour ${state.turn}` : PHASES[state.phase] ?? "En cours";
      const chapter = CAMPAIGN_REGIONS[state.region.id]?.name ?? regionName(state.region);
      return {
        status: state.phase === "campaign-complete" ? "finished" : "save",
        text: `${chapter} · ${phase} · ${state.campaign.completed.length}/${campaignPlayableCount()} chapitres`,
      };
    }
    const state = new JourneySession().restore(save);
    const where = state.phase === "playing" ? `Tour ${state.turn}` : PHASES[state.phase] ?? "En cours";
    return {
      status: JOURNEY_LIVE.includes(state.phase) ? "save" : "finished",
      text: `${getCaravan(state.banner).name} · ${DIFFICULTIES[save.options?.difficulty ?? "normal"].label} · Région ${state.region.index}/${JOURNEY_STAGES} · ${where}`,
    };
  } catch {
    return { status: "unreadable", text: "Sauvegarde d’une autre version : conservée, mais non reprise." };
  }
}

const FORMATS = { "canaan-region": "journey", "canaan-campaign": "campaign" };
const MAX_FILE = 2_000_000;

/** The profile's save as stored, to be written to a file (null when there is none). */
export function exportText(profile, mode, storage = globalThis.localStorage) {
  try { return storage.getItem(saveKey(profile, mode)); } catch { return null; }
}

/**
 * Reads an exported file without storing anything: a save, or the end-of-voyage report that holds one.
 * The game is replayed command by command, and only that verified replay is kept.
 * @returns {{ mode: "journey"|"campaign", save: object } | { error: string }}
 */
export function readExport(text) {
  if (typeof text !== "string" || text.length > MAX_FILE) return { error: "Ce fichier est trop volumineux pour une sauvegarde de Canaan." };
  let save;
  try { save = JSON.parse(text); } catch { return { error: "Ce fichier n’est pas une sauvegarde de Canaan." }; }
  if (save?.report && save.save) save = save.save;
  const mode = Object.hasOwn(FORMATS, save?.format ?? "") ? FORMATS[save.format] : null;
  if (!mode) return { error: "Ce fichier n’est pas une sauvegarde de Canaan." };
  try {
    const session = mode === "campaign" ? new CampaignSession() : new JourneySession();
    session.restore(save);
    return { mode, save: session.exportSave() };
  } catch {
    return { error: "Cette sauvegarde vient d’une autre version du jeu ou elle est abîmée. Rien n’a été changé." };
  }
}

/** Puts a save checked by readExport into a profile. False when the browser refuses to store it. */
export function storeImport(profile, { mode, save }, storage = globalThis.localStorage) {
  const Store = mode === "campaign" ? CampaignSaveStore : RegionSaveStore;
  return new Store(() => storage, saveKey(profile, mode)).write(save);
}

/**
 * Saves of older rules, set aside by RegionSaveStore when a new game took their place.
 * @returns {{ key: string, mode: "journey"|"campaign", rules: string }[]}
 */
export function listArchives(profile, storage = globalThis.localStorage) {
  const found = [];
  try {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      for (const mode of Object.keys(BASE)) {
        const prefix = saveKey(profile, mode) + ".archive.";
        if (key.startsWith(prefix)) found.push({ key, mode, rules: key.slice(prefix.length) });
      }
    }
  } catch { return []; }
  return found.sort((a, b) => a.key.localeCompare(b.key));
}
export function archiveText(archive, storage = globalThis.localStorage) {
  try { return storage.getItem(archive.key); } catch { return null; }
}
export function clearArchives(profile, storage = globalThis.localStorage) {
  for (const { key } of listArchives(profile, storage)) {
    try { storage.removeItem(key); } catch { /* nothing to remove */ }
  }
}

/** Removes everything a profile holds: its two saves and its archives. The screen asks first. */
export function clearProfile(profile, storage = globalThis.localStorage) {
  clearArchives(profile, storage);
  for (const mode of Object.keys(BASE)) {
    try { storage.removeItem(saveKey(profile, mode)); } catch { /* nothing to remove */ }
  }
}
