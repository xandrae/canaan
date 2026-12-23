import { presentationPlan, effectTone } from "./PresentationPlan.js";
import { eventText } from "./presenters.js";
import { cardName } from "./names.js";
import { findCard } from "../../domain/v2/zones.js";

export function journalLines(state, limit = 7) {
  return presentationPlan(state.log).map(e => {
    if (e.type === "visual-batch") {
      const n = e.events.length, cards = `${n} carte${n > 1 ? "s" : ""}`;
      if (e.operation === "draw") return `Pioche : ${cards}.`;
      if (e.operation === "discard") return `Défausse : ${cards}.`;
      if (e.operation === "recall") return `Retour en main : ${cards}.`;
      return e.events.map(x => `${cardName(findCard(state, x.cardId)?.card ?? { name: x.name ?? "Un membre" })} : +${x.amount ?? 1} XP`).join(" · ");
    }
    return eventText(e, state) || {
      assigned: `${cardName(findCard(state, e.cardId)?.card ?? { name: "Un membre" })} rejoint un objectif.`,
      "turn-started": `Tour ${e.turn}.`,
      "power-played": "Pouvoir joué.",
      upkeep: "Consommation : −1 vivre.",
      shuffle: "La défausse est remélangée.",
    }[e.type] || "";
  }).filter(Boolean).slice(0, limit);
}

const ICON_OF = {
  draw: "deck", discard: "discard", recall: "recruit", "campaign-xp": "star",
  assigned: "route", "power-played": "power", upkeep: "vivres", supplies: "vivres", shuffle: "deck-order",
  "objective-completed": "laurel", damage: "wound", "main-pressure": "wound", famine: "burned", burned: "burned",
  heal: "hp", shielded: "shield", protected: "shield", intercepted: "shield", recruited: "recruit", "support-gained": "recruit",
  equipped: "equipment", "threshold-increased": "hourglass", "threshold-reduced": "threshold-down",
};
const names = (state, events) => events.map((x) => cardName(findCard(state, x.cardId)?.card ?? { name: x.name ?? "un membre" })).join(", ");
const objectiveTitle = (state, id) => state.objectives.find((o) => o.id === id)?.title ?? null;

/** Why cards went to the discard, read from the events around them. */
function discardText(state, batch, next) {
  const who = names(state, batch.events);
  if (batch.events.some((x) => x.reason === "famine")) return { text: `Famine : ${who} rejoint la défausse, affaibli.`, tone: "damage" };
  if (batch.events.some((x) => x.objectiveId)) return { text: `Le groupe victorieux rejoint la défausse : ${who}.`, detail: "Ses membres reviendront par la pioche." };
  if (next?.type === "turn-started") return { text: `Fin du tour : cartes non jouées défaussées (${who}).`, detail: "La main ne se garde pas d’un tour à l’autre ; elles reviendront par la pioche." };
  return { text: `Défausse : ${who}.` };
}

/**
 * The journal by turns, newest turn first, each turn told in order: what came into the hand,
 * where members went, what happened and why cards were discarded.
 */
export function journalTurns(state) {
  const plan = presentationPlan([...state.log].reverse());
  const turns = [];
  let current = { turn: null, entries: [] };
  plan.forEach((e, i) => {
    if (e.type === "turn-started") {
      if (current.entries.length || current.turn !== null) turns.push(current);
      current = { turn: e.turn, entries: [] };
      return;
    }
    const next = plan[i + 1];
    let entry = null;
    if (e.type === "visual-batch") {
      const n = e.events.length;
      if (e.operation === "draw") entry = { text: `Pioche : ${names(state, e.events)}.`, detail: n < 5 ? `${n} carte${n > 1 ? "s" : ""}.` : "" };
      else if (e.operation === "discard") entry = discardText(state, e, next);
      else if (e.operation === "recall") entry = { text: `Retour en main : ${names(state, e.events)}.` };
      else entry = { text: e.events.map((x) => `${cardName(findCard(state, x.cardId)?.card ?? { name: "Un membre" })} +${x.amount ?? 1} XP`).join(" · "), tone: "success" };
      entry.kind = e.operation;
    } else if (e.type === "assigned") {
      const place = objectiveTitle(state, e.objectiveId);
      entry = { text: `${cardName(findCard(state, e.cardId)?.card ?? { name: "Un membre" })} part ${place ? "vers « " + place + " »" : "sur un objectif"}.` };
    } else if (e.type === "objective-completed") {
      const place = objectiveTitle(state, e.objectiveId);
      entry = { text: place ? `« ${place} » est accompli.` : "Objectif accompli.", tone: "success" };
    } else if (e.type === "power-played") {
      entry = { text: `Pouvoir joué : ${cardName(findCard(state, e.cardId)?.card ?? { name: "un pouvoir" })}${e.cost ? ` (${e.cost} commandement)` : ""}.` };
    } else {
      const text = eventText(e, state) || { upkeep: "Un tour sans départ : −1 vivre.", shuffle: "La pioche est vide : la défausse est mélangée et devient la pioche." }[e.type];
      if (text) entry = { text, tone: effectTone(e) };
    }
    if (!entry?.text) return;
    entry.kind ??= e.type;
    entry.icon = ICON_OF[entry.kind] ?? "journal";
    current.entries.push(entry);
  });
  if (current.entries.length) turns.push(current);
  // Events before the first "Tour N" of the kept log belong to the turn before it.
  turns.forEach((t, i) => { if (t.turn === null) t.turn = turns[i + 1] ? turns[i + 1].turn - 1 : state.turn; });
  return turns.reverse();
}

/** The journal sheet's body. */
export function journalMarkup(state, esc, icon) {
  const turns = journalTurns(state);
  if (!turns.length) return '<p class="journal-empty">Rien encore : le journal raconte chaque tour dès le premier.</p>';
  return turns.map((t) =>
    `<section class="journal-turn"><h3>${t.turn > 0 ? `Tour ${t.turn}` : "Arrivée dans la région"}</h3><ol>` +
    t.entries.map((x) => `<li class="journal-entry tone-${x.tone ?? "neutral"}"><span class="journal-icon" aria-hidden="true">${icon(x.icon)}</span><span>${esc(x.text)}${x.detail ? `<small>${esc(x.detail)}</small>` : ""}</span></li>`).join("") +
    "</ol></section>").join("");
}
