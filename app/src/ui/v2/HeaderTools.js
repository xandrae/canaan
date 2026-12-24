// The in-game top bar: where the caravan is on its road (a row of stops, opens the route),
// the hero of a campaign (portrait, PV, whether the active is ready) and one Menu button.
import { html, escapeHtml as esc, closeButton } from "../dom.js";
import { JOURNEY_STAGES } from "../../content/v2/journey.js";
import { CAMPAIGN_CHAPTERS, CAMPAIGN_CONFRONTATIONS, CAMPAIGN_REGIONS, CAMPAIGN_RETURN_PATH, campaignPlayableCount } from "../../content/v2/campaign.js";
import { heroDefinition } from "../../content/v2/heroes.js";
import { heroCard } from "../../domain/v2/heroes.js";
import { cardIllustrationKey, illustrationUrl } from "../../infrastructure/illustrations.js";

/** The chapters of a campaign in the order they are played; unknown confrontations are null. */
export function campaignSequence(state) {
  const confrontations = [...(state.campaign?.confrontations ?? [])];
  const current = state.region.id;
  if (CAMPAIGN_CONFRONTATIONS.some((c) => c.id === current) && !confrontations.includes(current)) confrontations.push(current);
  while (confrontations.length < CAMPAIGN_CONFRONTATIONS.length) confrontations.push(null);
  return [...CAMPAIGN_CHAPTERS, ...confrontations, ...CAMPAIGN_RETURN_PATH];
}

/** The route button's face: one stop per region (or chapter), the current one lit. */
export function routeProgress(state) {
  const total = state.campaign ? campaignPlayableCount() : JOURNEY_STAGES;
  const index = state.region.index;
  const stops = Array.from({ length: total }, (_, i) =>
    `<i class="${i + 1 < index ? "is-done" : i + 1 === index ? "is-current" : ""}"></i>`).join("");
  return `<span class="route-stops" aria-hidden="true">${stops}</span><span class="route-text">${state.campaign ? "Chapitre" : "Région"} ${index}/${total}<small>Trajet</small></span>`;
}

/** The hero of a campaign as a small portrait with PV and the state of the active. */
export function heroChip(state) {
  const h = heroDefinition(state), card = heroCard(state);
  if (!h || !card) return null;
  const art = illustrationUrl(cardIllustrationKey(card));
  const used = state.campaign.heroes.activeUsed;
  return html(`<button type="button" class="hero-chip${used ? " is-used" : ""}" data-hero-talent aria-label="${esc(`${h.name}, ${card.hp} sur ${card.maxHp} PV, actif ${used ? "utilisé dans cette région" : "disponible"} : voir ses talents`)}">` +
    (art ? `<img src="${esc(art)}" alt="" width="34" height="34">` : "") +
    `<span class="hero-chip-text"><b>${esc(h.name)}</b><small>${card.hp}/${card.maxHp} PV</small></span>` +
    `<span class="hero-chip-active">${used ? "Actif utilisé" : "Actif prêt"}</span></button>`);
}

/** The campaign road as a list of chapters: done, current, still to come. */
export function CampaignRoute(state, extraLines = []) {
  const sequence = campaignSequence(state), index = state.region.index;
  const items = sequence.map((id, i) => {
    const status = i + 1 < index ? "is-done" : i + 1 === index ? "is-current" : "";
    const name = id ? CAMPAIGN_REGIONS[id]?.name ?? id : "Confrontation au choix";
    const note = i + 1 === index ? "Vous êtes ici" : i >= 3 && i < 3 + CAMPAIGN_CONFRONTATIONS.length && !id ? "Choisie depuis Tazir" : "";
    return `<li class="${status}"><span class="campaign-route-mark">${i + 1 < index ? "✓" : i + 1}</span><span>${esc(name)}${note ? `<small>${esc(note)}</small>` : ""}</span></li>`;
  }).join("");
  const el = html(`<section class="campaign-route-sheet"><h2>Trajet de la campagne</h2><div class="v2-detail-body" tabindex="0" role="region" aria-label="Trajet de la campagne"><ol class="campaign-route">${items}</ol>` +
    (extraLines.length ? `<ul class="v2-detail-list">${extraLines.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "") + "</div></section>");
  return el;
}

/**
 * Menu, in game: rules, options, back to the home menu, or save and leave the game.
 * @param {{ onRules: () => void, onOptions: () => void, onHome: () => void, onQuit: () => void, onClose: () => void }} o
 */
export function GameMenu({ onRules, onOptions, onHome, onQuit, onClose }) {
  const el = html(
    '<section class="game-menu"><h2>Menu</h2><p class="game-menu-note">La partie est enregistrée après chaque action.</p><div class="game-menu-actions">' +
      '<button type="button" class="settings-button" data-menu-rules>Afficher les règles</button>' +
      '<button type="button" class="settings-button" data-menu-options>Options</button>' +
      '<button type="button" class="settings-button" data-menu-home>Retour au menu principal</button>' +
      '<button type="button" class="settings-button settings-quit-button" data-menu-quit>Sauvegarder et quitter le jeu</button>' +
    "</div></section>",
  );
  el.prepend(closeButton(onClose));
  el.querySelector("[data-menu-rules]").onclick = onRules;
  el.querySelector("[data-menu-options]").onclick = onOptions;
  el.querySelector("[data-menu-home]").onclick = onHome;
  el.querySelector("[data-menu-quit]").onclick = onQuit;
  return el;
}
