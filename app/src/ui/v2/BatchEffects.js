import { findCard } from "../../domain/v2/zones.js";
import { cardName } from "./names.js";
import { resourcesAnchor } from "./RegionResources.js";

/** Group presentation only. The event's final snapshot is already computed. */
export async function presentBatch(ctx, view, root, cleanups) {
  const { event: batch, commit, wait, signal } = ctx;
  const events = batch.events;
  if (batch.operation === "campaign-xp") {
    commit();
    const summary = events.map(e => `${cardName(findCard(ctx.after, e.cardId)?.card ?? { name: "Membre" })} +${e.amount ?? 1} XP`).join(" · ");
    view.caption(resourcesAnchor(root), { title: "Expérience du groupe", subtitle: summary }, "recover", cleanups, ctx, 450);
    view.announce(`Expérience du groupe : ${summary}.`);
    await wait(450);
    return;
  }
  const operation = batch.operation;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cardsOf = () => events.map(e => view.card(e.cardId)).filter(Boolean);
  if (operation === "discard") {
    // Each card leaves its own place in the hand for the discard pile.
    if (!reduced) await travel(cardsOf(), view.zone("discard"), "out", ctx, cleanups);
    if (signal.aborted) return;
    commit();
  } else {
    // Drawn (from the deck) or recalled (from the discard): each card comes to its own place in the hand.
    commit();
    if (!reduced) await travel(cardsOf(), view.zone(operation === "draw" ? "deck" : "discard"), "in", ctx, cleanups);
    if (signal.aborted) return;
  }
  const target = operation === "discard" ? view.zone("discard") : root.querySelector(".hand-panel");
  view.highlight(target, "arrival", cleanups);
  const title = operation === "draw" ? "Pioche" : operation === "discard" ? "Défausse" : "Retour en main";
  const plural = events.length > 1;
  const subtitle = operation === "recall"
    ? `${events.length} carte${plural ? "s récupérées" : " récupérée"}, en plus de la main présente.`
    : `${events.length} carte${plural ? "s rejoignent" : " rejoint"} ${operation === "draw" ? "la main" : "la défausse"}.`;
  view.caption(target, { title, subtitle }, operation === "discard" ? "neutral" : "recover", cleanups, ctx, 220);
  view.announce(`${title} : ${subtitle}`);
  await wait(reduced ? 100 : 220);
}

/**
 * Moves the real cards between a pile and their place in the hand, one after the other.
 * Uses the separate translate/scale properties, so a card keeps its own tilt in the hand.
 */
function travel(cards, pile, direction, ctx, cleanups) {
  if (!cards.length || !pile || ctx.isSkipping()) return Promise.resolve();
  const p = pile.getBoundingClientRect();
  if (!p.width) return Promise.resolve();
  const speed = ctx.getSpeed() || 1;
  const runs = cards.map((el, i) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !el.animate) return Promise.resolve();
    const away = {
      translate: Math.round(p.left + p.width / 2 - r.left - r.width / 2) + "px " + Math.round(p.top + p.height / 2 - r.top - r.height / 2) + "px",
      scale: String(Math.min(1, Math.max(0.3, p.width / r.width))),
      opacity: 0.15,
    };
    const home = { translate: "0 0", scale: "1", opacity: 1 };
    const animation = el.animate(direction === "in" ? [away, home] : [home, away], {
      duration: 300 / speed,
      delay: (i * 75) / speed,
      easing: direction === "in" ? "cubic-bezier(.2,.7,.3,1)" : "cubic-bezier(.5,0,.75,.4)",
      fill: direction === "in" ? "backwards" : "forwards",
    });
    cleanups.push(() => animation.cancel());
    return animation.finished.catch(() => {});
  });
  return Promise.all(runs);
}
