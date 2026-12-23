import { cardName, equipmentLabel } from "./names.js";
import { escapeHtml as esc } from "../dom.js";
import { cardArtStyle, cardIllustrationKey, illustrationStyle } from "../../infrastructure/illustrations.js";
import { domainValue, minimumPowerCost } from "../../domain/v2/modifiers.js";
import { icon } from "../icons.js";
import { labels, powerText, talentLabels } from "./presenters.js";
import { HEROES } from "../../content/v2/heroes.js";

// A power read without its text: what it gives, where it goes, whether it lasts only this
// turn and what it costs besides. The same chips, on the same left edge, as a member's domains.
const GROUP = ["target-group", "", "is-sign", "Sur les membres d’un lieu"];
const PLACE = ["place", "", "is-sign", "Sur un lieu"];
const RANDOM = ["target-random", "", "is-sign", "Au hasard parmi les membres défaussés encore debout"];
const TURN = ["sun", "", "is-sign", "Ce tour seulement ; sans soleil, l’effet dure la région"];
const POWER_READING = {
  draw: (e) => [["cards", "+" + e.count, "", `Piocher ${e.count} cartes`]],
  recall: (e) => [["recruit", String(e.count ?? 1), "", "Rappeler en main un membre défaussé, tiré au hasard"], RANDOM],
  "heal-objective": (e) => [["hp", "+" + e.amount, "is-care", `Soigner ${e.amount} PV à chaque membre blessé`], GROUP],
  "shield-objective": (e) => [["shield", String(e.amount), "is-care", `Protéger chaque membre contre ${e.amount} blessure`], GROUP],
  diversion: () => [["danger-off", "", "", "Écarter les menaces locales"], PLACE, TURN],
  "forced-march": (e) => [["route", "+" + e.amount, "", `+${e.amount} à un domaine choisi`], ["vivres", "−1", "is-cost", "Coûte 1 vivre"], TURN],
  "order-deck": (e) => [["deck-order", String(e.count), "", `Ordonner les ${e.count} prochaines cartes`]],
  "night-work": () => [["hourglass", "+1", "", "Une validation de tenue en plus"], ["wound", "1", "is-cost", "Coûte 1 blessure au groupe"], PLACE],
  "prepare-site": (e) => [["threshold-down", "−" + e.amount, "", `Seuil d’un lieu vide −${e.amount}`], PLACE],
};
export function powerReading(card) {
  const e = card.effects?.[0];
  const chips = e?.domain
    ? [[e.domain, "+" + e.amount, e.domain, `+${e.amount} ${labels[e.domain]}`], GROUP]
    : (POWER_READING[e?.type]?.(e) ?? []);
  return (
    '<span class="card-domains power-reading" aria-hidden="true">' +
    chips
      .map(([name, value, cls, title]) => `<span class="domain-value ${cls}" title="${esc(title)}">${icon(name)}${value ? `<b>${esc(value)}</b>` : ""}</span>`)
      .join("") +
    "</span>"
  );
}

/** Pure presentation shared by the hand and card offers. */
export function tokenMarkup(state, card) {
  const power = card.type === "power";
  const minimumCost = power ? minimumPowerCost(state, card) : 0;
  const discounted = power && minimumCost < card.commandCost;
  const symbol = power
    ? (card.effects[0].domain ??
      {
        "heal-objective": "hp",
        "shield-objective": "shield",
        draw: "cards",
        recall: "recruit",
        diversion: "danger-off",
        "forced-march": "route",
        "order-deck": "deck-order",
        "night-work": "hourglass",
        "prepare-site": "threshold-down",
      }[card.effects[0].type] ??
      "power")
    : "";
  const caption = power
    ? powerText(card)
    : [
        card.heroId ? HEROES[card.heroId].talent : "",
        card.talent ? talentLabels[card.talent] : "",
        card.equipment
          ? (card.equipments ?? [card.equipment]).map(equipmentLabel).join(" · ")
          : "",
      ]
        .filter(Boolean)
        .join(" · ");
  const illustrated = Boolean(cardIllustrationKey(card));
  // Blue carvings mean a talent of one's own; an equipment alone leaves the bronze plain.
  const carved = !power && Boolean(card.talent || card.heroId);
  const hero = !power && Boolean(card.heroId);
  const fate = power
    ? `<span class="power-fate" title="${card.exhaustOnUse ? "Épuisé pour la région" : "Défaussé après usage"}">${icon(card.exhaustOnUse ? "exhausted" : "discard")}</span>`
    : "";
  // A power that strengthens one domain wears that domain's colour on its carved band.
  const powerDomain = power ? card.effects?.[0]?.domain : undefined;
  const laurel = hero ? `<span class="hero-laurel" title="Héros">${icon("laurel")}</span>` : "";
  const face = `<span class="token-face${power ? " is-power-token" : ""}${carved ? " has-special-effect" : ""}${hero ? " is-hero-token" : ""}${powerDomain ? " domain-" + powerDomain : ""}"><span class="card-art ${power ? "power-art" : "portrait"}${illustrated ? " is-illustrated" : ""}" style="${cardArtStyle(card)}">${power && !illustrated ? `<span class="power-seal">${icon(symbol)}</span>` : ""}</span>${equipmentSlots(state, card)}`;
  const domains = power
    ? powerReading(card)
    : `<span class="card-domains">${["guerre", "science", "travail"].map((domain) => `<span class="domain-value ${domain}" title="${labels[domain]}" aria-label="${labels[domain]} ${domainValue(state, card, domain)}">${icon(domain)}<b>${domainValue(state, card, domain)}</b></span>`).join("")}</span>`;
  const health = power
    ? `<span class="token-health" title="${discounted ? "Coût réduit avec la Chanteuse : " + minimumCost + " ; sinon " + card.commandCost : "Coût en commandement"}">${icon("command")}${discounted ? minimumCost + "–" : ""}${card.commandCost}</span>`
    : `<span class="token-health${card.hp < card.maxHp ? " is-wounded" : ""}" title="Points de vie">${icon("hp")}${card.hp}/${card.maxHp}${card.shield ? icon("shield") : ""}</span>`;
  return (
    face +
    domains +
    health +
    (carved ? '<span class="token-special" role="img" aria-label="Gravures lumineuses : talent"></span>' : "") +
    laurel +
    fate +
    `</span><span class="card-name">${esc(cardName(card))}</span><span class="token-caption${power ? " power-copy" : ""}">${esc(caption)}</span>` +
    (power
      ? `<span class="card-footer">${card.exhaustOnUse ? "Épuisé pour la région" : "Défaussé après usage"}</span>`
      : "")
  );
}

/**
 * Objects carried, one round slot each, with what they add. In the campaign a member has two
 * places: once one is used, the free one shows as an empty ring.
 */
function equipmentSlots(state, card) {
  const items = (card.equipments?.length ? card.equipments : card.equipment ? [card.equipment] : []).filter(Boolean);
  if (!items.length) return "";
  const places = state?.campaign ? 2 : items.length;
  const slots = Array.from({ length: Math.max(places, items.length) }, (_, i) => items[i]);
  return '<span class="token-equipment-slots">' + slots.map((item) => item
    ? `<span class="token-equipment-art equipment-${esc(item.domain)}" style="${illustrationStyle('item-equipment-' + item.domain)}" role="img" aria-label="${esc(equipmentLabel(item))}" title="${esc(equipmentLabel(item))}"><b>+${esc(item.amount)}</b></span>`
    : '<span class="token-equipment-art is-free" title="Emplacement d’objet libre" aria-label="Emplacement d’objet libre" role="img"></span>').join("") + "</span>";
}
