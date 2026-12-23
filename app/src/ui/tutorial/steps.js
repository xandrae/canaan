// Guided first turn: what each step says, where it points, and when it moves on.
// Pure module (no DOM): texts are built from the player's controls through
// ../input/labels.js, so remapped keys and the gamepad are always named correctly.
import { controlText, globalPowerHint } from "../input/labels.js";

export const TUTORIAL_KEY = "canaan.tutorial.v1";

/**
 * `anchor` is a CSS selector on the board, lit up while the rest is dimmed; `waits`
 * names the gesture that moves the guide on by itself. "Suivant" is always there too.
 */
export const TUTORIAL_STEPS = Object.freeze([
  { id: "welcome", anchor: ".main-objective", title: "Le but de la région" },
  { id: "hand", anchor: ".hand-slot", title: "Votre caravane", waits: "select" },
  { id: "target", anchor: ".board-slot", title: "Choisir un objectif", waits: "assign" },
  { id: "final", anchor: ".board-slot", title: "Attention : une affectation est définitive", warning: true },
  { id: "resources", anchor: ".v2-resources-values", title: "Vivres et commandement" },
  { id: "powers", anchor: ".hand-card.power-card", title: "Les pouvoirs", optional: "power" },
  { id: "hero", anchor: ".hero-chip", title: "Votre héros", optional: "hero" },
  { id: "details", anchor: ".board-slot", title: "Tout est consultable" },
  { id: "end", anchor: ".end-turn", title: "Finir le tour", waits: "endTurn" },
  { id: "done", anchor: ".game-header nav", title: "Bon voyage" },
]);

const said = (template, bindings, context) => controlText(template, bindings, context);

/** Text of a step for the input in use (`context.mode`: mouse, keyboard or gamepad). */
export function stepText(id, bindings, context) {
  const mouse = context.mode === "mouse";
  const pad = context.mode === "gamepad";
  switch (id) {
    case "welcome":
      return "Le principal, en haut, fait franchir la région : réunissez son seuil d’influence avant l’échéance. Les lieux secondaires demandent des domaines (Guerre, Science, Travail) et donnent des récompenses.";
    case "hand":
      return "Voici votre main : chaque membre apporte des domaines, de l’influence et ses PV. " +
        (mouse ? "Cliquez sur un membre pour le choisir, ou glissez-le directement sur un objectif."
          : said(pad ? "Placez-vous sur un membre avec {move} puis appuyez sur {confirm}." : "Placez-vous sur un membre avec {move} puis appuyez sur {confirm} (la souris marche aussi).", bindings, context));
    case "target":
      return "Choisissez où l’envoyer : en passant sur un objectif, l’aperçu annonce ce que le membre apporte et ce qu’il risque. Réfléchissez avant de valider : il n’y a pas de retour en arrière. " +
        (mouse ? "Cliquez sur un objectif pour l’y affecter. Échap ou un nouveau clic sur le membre annule."
          : said(pad ? "Choisissez l’objectif avec {move}, validez avec {confirm} ; {cancel} annule." : "Choisissez l’objectif avec {move} ou les touches 1 à 9, validez avec {confirm} ; {cancel} annule.", bindings, context));
    case "final":
      return "Un membre affecté ne se reprend pas, ni pendant le tour ni après : il n’y a pas de bouton Annuler. Ses effets d’entrée (blessure, révélation) s’appliquent tout de suite, et il ne quitte l’objectif qu’en le réussissant, épuisé ou victime de la famine. À la fin du tour, les lieux qui ont atteint leurs seuils se résolvent de gauche à droite ; les dangers ne blessent que les membres engagés.";
    case "resources":
      return "Chaque tour sans départ consomme un vivre ; à court de vivres, la famine tue sans prévenir. Le commandement paie les pouvoirs et se renouvelle à chaque tour.";
    case "powers":
      return "Les pouvoirs coûtent du commandement. Pouvoir ciblé : " +
        (mouse ? "clic puis objectif, ou glisser-déposer. " : said("choisissez-le avec {confirm} puis un objectif. ", bindings, context)) +
        "Pouvoir global : " + globalPowerHint(bindings, context).replace(/^./, (c) => c.toLowerCase()) + ".";
    case "hero":
      return "Votre héros voyage avec la caravane. S’il tombe à 0 PV, le chapitre est perdu et se recommence depuis son début. Son portrait, en haut, montre ses PV et ouvre ses talents : un passif toujours actif, et un actif utilisable une fois par région.";
    case "details":
      return mouse
        ? "Survolez un membre pour voir ses domaines et ses PV. Le nom d’un objectif ouvre sa fiche (seuils, récompenses, dangers) ; un membre déjà affecté s’ouvre d’un clic. Les piles et le journal se lisent à droite."
        : said("{details} ouvre la fiche de ce qui est sous le curseur : seuils, récompenses, dangers. {zones} passent de la main au plateau, aux réserves et au bandeau.", bindings, context);
    case "end":
      return mouse
        ? "Quand vos affectations sont faites, cliquez sur Fin du tour. La main restante est défaussée, puis vous repiochez cinq cartes."
        : said("Quand vos affectations sont faites, appuyez sur {endTurn} (ou allez sur Fin du tour avec {zones} et appuyez sur {confirm}). La main restante est défaussée, puis vous repiochez cinq cartes.", bindings, context);
    case "done":
      return mouse
        ? "Vous savez l’essentiel. Le Menu, en haut à droite, affiche les règles complètes ; ses Options rejouent ce guide."
        : said("Vous savez l’essentiel. {menu} ouvre le Menu : les règles complètes, et les Options qui rejouent ce guide et modifient les commandes.", bindings, context);
    default:
      return "";
  }
}

/**
 * What the board shows now, read by the tutorial to move on by itself.
 * @typedef {{ selected: "member"|"power"|null, attached: number, turn: number, hasPower: boolean, hasHero?: boolean }} Snapshot
 */

/** Index of the step to show after `index`, given the board now and when the step began. */
export function advance(index, now, start) {
  const step = TUTORIAL_STEPS[index];
  if (!step) return index;
  // A member placed by drag-and-drop skips straight past the selection steps.
  if ((step.id === "hand" || step.id === "target") && now.attached > start.attached) return indexOf("final");
  if (step.id === "hand" && now.selected === "member") return index + 1;
  if (step.id === "target" && now.selected !== "member") return indexOf("hand");
  if (step.id === "end" && now.turn > start.turn) return indexOf("done");
  return index;
}

/** Step after a "Suivant" press, skipping optional steps that do not apply. */
export function nextIndex(index, now) {
  const id = TUTORIAL_STEPS[index]?.id;
  // Read without playing: the selection steps are skipped, never the warning that follows them.
  let next = id === "hand" || id === "target" ? indexOf("final") : index + 1;
  while (skipped(TUTORIAL_STEPS[next], now)) next++;
  return next;
}

/**
 * Step to go back to ("Précédent"), taken from the steps already shown. A step that
 * would move on by itself at once (choosing a target with no member chosen…) is passed.
 * @param {number[]} history indices shown before the current one; the result is removed
 */
export function backIndex(history, now) {
  while (history.length) {
    const index = history.pop();
    const id = TUTORIAL_STEPS[index]?.id;
    if (id === "target" && now.selected !== "member") continue;
    if (id === "hand" && now.selected === "member") continue;
    return index;
  }
  return -1;
}

/** An optional step that does not apply now: no power in hand, or no hero (outside a campaign). */
function skipped(step, now) {
  return (step?.optional === "power" && !now.hasPower) || (step?.optional === "hero" && !now.hasHero);
}

export function indexOf(id) {
  return TUTORIAL_STEPS.findIndex((step) => step.id === id);
}

/**
 * The guide opens by itself at the very start of a first region, once. Asked again
 * from the settings ("replay"), it opens on the next playable board, whatever the turn.
 */
export function shouldStart(stored, state) {
  if (state.phase !== "playing" || state.decision) return false;
  if (stored?.status === "replay") return true;
  if (stored?.status === "done" || stored?.status === "skipped") return false;
  return state.turn === 1 && state.region?.index === 1;
}
