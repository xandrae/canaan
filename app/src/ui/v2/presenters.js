import { cardName, regionName, namedText, objectiveName } from "./names.js";
import { objectiveDomainValue, totalValue } from "../../domain/v2/modifiers.js";
export const labels = {
  guerre: "Guerre",
  science: "Science",
  travail: "Travail",
  passage: "Passage",
  ouvrage: "Ouvrage",
  itineraire: "Itinéraire",
  toits: "Passage des toits",
  reperes: "Repères des passeurs",
  canal: "Canal dégagé",
  galeries: "Plans des galeries",
  cordes: "Prises de corde",
  vergers: "Chemin des vergers",
  traverse: "Traverse intérieure",
  rampe: "Étais de la rampe",
  derivation: "Petit canal",
  poterne: "Poterne des mulets",
  vantail: "Vantail disjoint",
  relais: "Relais des chevaux",
};
export const talentLabels = {
  pathfinder: "Éclaireuse : révèle le prochain lieu à son affectation, une fois par région",
  "field-medic": "Porteur : après une réussite, soigne 1 PV à un autre participant survivant, une fois par région",
  cantor: "Chanteuse : le premier pouvoir ciblant son groupe coûte 1 commandement de moins, une fois par région (bonus commun)",
  foreman: "Contremaîtresse : +1 Travail sur les objectifs demandant deux domaines différents ; aucun bonus d’influence",
  guardian: "Gardienne : intercepte 1 blessure / tour",
  archivist: "Archiviste : prépare la pioche après un succès Science",
  artisan: "Artisan : +2 Travail sur les ouvrages",
  forager:
    "Intendant : +1 vivre au premier ravitaillement réussi avec un intendant, une fois par région",
};
export function conditionText(c, o) {
  switch (c.type) {
    case "domain":
      return `${labels[c.domain]} ${c.amount}`;
    case "total":
      return `Influence ${c.amount}`;
    case "hp":
      return `${c.amount} PV cumulés`;
    case "members":
      return c.max ? `${c.min}–${c.max} membres` : `${c.min} membres`;
    case "preparations":
      return `${c.amount} préparatifs parmi ${c.tags.map((tag) => labels[tag] ?? tag).join(" / ")}`;
    case "all":
      return c.rules.map((r) => conditionText(r, o)).join(" + ");
    case "any":
      return c.rules.map((r) => conditionText(r, o)).join(" OU ");
    case "hold":
      return `${conditionText(c.rule, o)} · tenir ${c.turns} tours (${o.holdCount ?? 0}/${c.turns})`;
    case "paid":
      return "payer 2 vivres";
    default:
      return c.type;
  }
}
export function score(s, o) {
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const compound = (children, operator) => {
    const ratio =
      operator === "all"
        ? Math.min(...children.map((c) => c.ratio))
        : Math.max(...children.map((c) => c.ratio));
    return {
      value: Math.floor(ratio * 100),
      max: 100,
      ratio,
      percent: true,
      label: "Progression",
      operator,
      text: children
        .map((c) =>
          c.operator && c.operator !== operator ? `(${c.text})` : c.text,
        )
        .join(operator === "all" ? " ET " : " OU "),
    };
  };
  const count = (label, value, max, displayMax = max) => ({
    label,
    value,
    max,
    displayMax,
    ratio: clamp(max > 0 ? value / max : 1),
    text: `${label} ${value}/${displayMax}`,
  });
  const visit = (c) => {
    switch (c.type) {
      case "all":
      case "any":
        return compound(c.rules.map(visit), c.type);
      case "domain":
        return count(
          labels[c.domain] ?? c.domain,
          objectiveDomainValue(s, o, c.domain),
          c.amount,
        );
      case "total":
        return count(
          "Influence",
          o.attached.reduce((n, m) => n + totalValue(s, m), 0),
          c.amount,
        );
      case "hp":
        return count(
          "PV",
          o.attached.reduce((n, m) => n + m.hp, 0),
          c.amount,
        );
      case "members": {
        const result = count(
          "Membres",
          o.attached.length,
          c.min,
          c.max ? `${c.min}–${c.max}` : c.min,
        );
        if (c.max !== undefined && o.attached.length > c.max) {
          result.ratio = 0;
          result.text += " · trop de membres";
        }
        return result;
      }
      case "preparations":
        return count(
          "Préparatifs",
          new Set(s.region.preparations.filter((tag) => c.tags.includes(tag)))
            .size,
          c.amount,
        );
      case "paid":
        return {
          ...count("Offrande", o.paid ? 1 : 0, 1),
          text: o.paid
            ? "Offrande payée"
            : `Offrande : ${o.payment ?? 2} vivres`,
        };
      case "hold":
        return compound(
          [visit(c.rule), count("Tenue", o.holdCount ?? 0, c.turns)],
          "all",
        );
      default:
        return {
          label: "Progression",
          value: 0,
          max: 1,
          ratio: 0,
          text: conditionText(c, o),
        };
    }
  };
  return visit(o.condition);
}
export function powerText(c) {
  const e = c.effects[0];
  const tactical = {
    diversion: "Annuler les menaces locales d’un objectif pour ce tour (hors échéances régionales et famine)",
    "forced-march": "Payer 1 vivre : +3 à un domaine choisi sur un objectif occupé, ce tour seulement (bonus total, une fois par lieu et par tour)",
    "order-deck": "Regarder les trois prochaines cartes de la pioche et choisir leur ordre ; ne pioche aucune carte",
    "night-work": "Ajouter une validation à une tenue dont le seuil est atteint, puis répartir 1 blessure dans le groupe ; réussite à la résolution normale",
    "prepare-site": "Sur un lieu vide sans approche : réduire un seuil de domaine de 2 jusqu’à sa réussite, non cumulable",
  };
  if (tactical[e.type]) return tactical[e.type];
  if (e.type === "heal-objective")
    return "Soigner 1 PV à chaque membre blessé d’un objectif";
  if (e.type === "shield-objective")
    return "Protéger chaque membre d’un objectif contre 1 blessure";
  return e.type === "draw"
    ? `Piocher ${e.count} cartes`
    : e.type === "recall"
      ? "Rappeler en main un membre défaussé, tiré au hasard"
      : `+${e.amount} ${labels[e.domain]} aux membres d’un objectif · cette région`;
}
export function eventText(e, before) {
  const cards = [
    ...Object.values(before.zones).flat(),
    ...before.objectives.flatMap((o) => o.attached),
  ];
  const card = cards.find((c) => c.id === e.cardId);
  const name = card ? cardName(card) : "Un membre";
  return namedText(
    {
      "approach-chosen": `Approche engagée : ${e.approachName}${e.suppliesCost ? ` (−${e.suppliesCost} vivre)` : ""}.`,
      diverted: "Les menaces locales de ce lieu sont neutralisées pour ce tour.",
      "objective-pushed": `Marche forcée : +${e.amount} ${labels[e.domain] ?? ""} pour ce tour, contre 1 vivre.`,
      "site-prepared": "Le lieu est préparé : son seuil a été réduit.",
      "night-worked": "Le travail de nuit avance la tenue ; une blessure doit être répartie.",
      "hold-broken": "La tenue est interrompue : son seuil n’est plus atteint après la blessure.",
      "deck-ordered": "Les prochaines cartes de la pioche ont été ordonnées.",
      "site-warded": "La prochaine menace locale de ce lieu sera annulée.",
      "local-threat-averted": "La menace locale est évitée.",
      "hero-sites-revealed": e.sites?.length ? `Lieux prévus : ${e.sites.map(o => `${o.regionName} : ${o.title}`).join(" · ")}.` : "Aucun prochain chapitre : la libération de Canaan termine la campagne.",
      "sites-revealed": `Prochains lieux : ${(e.titles ?? []).join(" → ") || "réserve épuisée"}.`,
      "power-prepared": "Un pouvoir de la défausse est placé au-dessus de la pioche.",
      "power-retired": "Un pouvoir est retiré du voyage pour l’échange.",
      "regional-deadline": `Échéance régionale : ${e.label}.`,
      "alarm-triggered": `Menace ponctuelle : ${e.label}.`,
      "supplies-lost": `Réserves perdues : ${e.before - e.after} vivre(s).`,
      "site-unstable": "Le lieu est devenu instable.",
      "supplies-dried": `Ravitaillement réduit : ${e.amount} vivre(s) de base restant(s).`,
      "support-gained": `${e.name} rejoint votre défausse.`,
      recruited: `${e.name ?? "Un membre"} rejoint la caravane et la défausse.`,
      recall: `${name} revient dans votre main.`,
      burned: `${name} meurt de faim.`,
      famine: before.campaign ? `Famine : ${e.count} membre(s) touché(s), une blessure puis défausse des survivants.` : `Famine : ${e.count} membre(s) perdu(s).`,
      "main-pressure": `La route éprouve la caravane : ${name} est visé.`,
      damage: `${name} perd ${e.before - e.after} PV${e.source ? ` · ${e.source === "entry" ? "coût à l’affectation" : e.source === "main-wave" ? "danger du principal" : e.source === "local" ? "danger local" : e.source}` : ""}.`,
      "campaign-xp": `${name} gagne ${e.amount ?? 1} XP (${e.xp}).`,
      "hero-active": `${e.hero} utilise son talent actif.`,
      "hero-entry-protected": `${name} est protégé de la blessure d’entrée par Hador.`,
      "hero-recovery-planned": `${name} rejoindra une prochaine main après son renouvellement.`,
      "campaign-promoted": `${name} atteint le rang ${e.rarity}.`,
      "campaign-halt": `Activité de halte : ${{ forage: "fourrager", heal: "soigner", train: "entraîner" }[e.activity]}.`,
      "campaign-aid": e.text,
      "campaign-retried": "Le chapitre reprend avec la caravane et la graine de départ.",
      supplies: `Vivres : ${e.before} → ${e.after}.`,
      preparation: `Préparatif obtenu : ${labels[e.tag] ?? e.tag}.`,
      equipped: `${name} reçoit son équipement.`,
      shielded: `${name} reçoit une protection.`,
      protected: `${name} est protégé.`,
      intercepted: `${name} intercepte la blessure.`,
      heal: `${name} récupère ${e.after - e.before} PV.`,
      "objective-completed": "Objectif accompli.",
      "region-completed": `Région franchie : ${regionName(before.region)}.`,
      "camp-entered":
        "La caravane fait halte : les épuisés reviennent, les équipements sont conservés.",
      "route-opened": "Choisissez la prochaine région.",
      "voyage-completed": "La caravane a atteint Canaan.",
      "objective-paid": "Offrande : 2 vivres.",
      "decision-skipped": "Récompense ignorée.",
      "threshold-increased": `Seuil de ${e.objectiveId === "main" ? "la route principale" : "cet objectif"} : ${e.amount}${e.increase ? ` (+${e.increase})` : ""}${e.sourceTitle ? ` · ${e.sourceTitle}` : ""}.`,
      "threshold-reduced": `Seuil principal : ${e.before} → ${e.after} grâce à ${objectiveName(before.region,{id:e.sourceObjectiveId,title:e.sourceTitle??e.sourceObjectiveId})}.`,
    }[e.type] ?? "", before.region.id
  );
}
