import { EffectsView } from "../effects/EffectsView.js";
import { eventText } from "./presenters.js";
import { placeToken, tokenImpact } from "./TokenPlacement.js";
import { rollObjective } from "./RollObjective.js";
import { effectArrow, effectLink } from "./EffectArrow.js";
import { effectTone } from "./PresentationPlan.js";
import { presentBatch } from "./BatchEffects.js";
import { resourcesAnchor } from "./RegionResources.js";
import { cardLabel } from "./names.js";
import { findCard } from "../../domain/v2/zones.js";
import { gaugeValue, fillGauge, celebrate, rewardFlight, bumpCounter } from "./BoardMotion.js";
import { tookRecently } from "./CardChoices.js";
export class RegionEffects {
  constructor(root, announce) {
    this.shared = new EffectsView(root, announce);
    this.root = root;
    this.announce = announce;
  }
  async present(ctx) {
    const { event: e, commit, signal, wait } = ctx,
      cleanups = [];
    const previous = this.shared.card(e.cardId),
      source = previous?.closest(".objective");
    // Gauges are read before the board is redrawn, so they can fill from there.
    const mainNode = () => this.root.querySelector(".main-objective");
    const gauges = { main: gaugeValue(mainNode()), target: e.objectiveId ? gaugeValue(this.shared.objective(e.objectiveId)) : null };
    try {
      if (ctx.isSkipping()) {
        commit();
        return;
      }
      if (e.type === "visual-batch") {
        await presentBatch(ctx, this.shared, this.root, cleanups);
        return;
      }
      if (e.type === "exhausted") {
        const member = findCard(ctx.before, e.cardId)?.card;
        this.shared.highlight(previous, "exhausted", cleanups);
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!reduced && previous) {
          this.shared.fly(previous, this.shared.zone("exhausted"), 200, ctx, cleanups);
          await wait(200);
        }
        if (signal.aborted) return;
        commit();
        const pile = this.shared.zone("exhausted");
        this.shared.highlight(pile, "exhausted", cleanups);
        const text = `${member ? cardLabel(member) : "Carte"} indisponible jusqu’à la prochaine région.`;
        this.shared.caption(pile, { title: "Épuisé", subtitle: text }, "exhausted", cleanups, ctx, 320);
        this.announce(text); await wait(320);
        return;
      }
      if (e.type === "assigned") {
        const target = this.shared.objective(e.objectiveId);
        await placeToken(previous, target, ctx, cleanups);
        if (signal.aborted) return;
      }
      if (e.type === "power-played" && e.objectiveId) {
        const origin = previous?.getBoundingClientRect();
        commit();
        effectArrow(origin, this.shared.objective(e.objectiveId), "power", ctx, cleanups);
        this.shared.highlight(this.shared.objective(e.objectiveId), "success", cleanups);
        this.announce("Pouvoir joué sur cet objectif.");
        await wait(240);
        return;
      }
      if (e.type === "objective-replaced") {
        const old = this.shared.objective(e.previousId);
        const closing = [];
        const clearClosing = () => closing.splice(0).forEach(cleanup => cleanup());
        cleanups.push(clearClosing);
        rollObjective(old, ctx, closing);
        await wait(matchMedia('(prefers-reduced-motion: reduce)').matches ? 160 : 480);
        if (signal.aborted) return;
        // Remove the viewport rollers before committing/rendering the next card.
        clearClosing();
      }
      if (["recruited", "support-gained"].includes(e.type) && !tookRecently()) {
        // A won recruit or power leaves its place and joins the discard pile, where it really goes.
        const place = this.shared.objective(e.objectiveId);
        const flew = rewardFlight(place?.querySelector(".objective-reward") ?? place, this.shared.zone("discard"), ctx, e.type === "recruited" ? "member" : "power");
        if (flew) await wait(480);
        if (signal.aborted) return;
      }
      commit();
      const target = e.objectiveId ? this.shared.objective(e.objectiveId) : null;
      fillGauge(target, gauges.target, ctx);
      if (target !== mainNode()) fillGauge(mainNode(), gauges.main, ctx);
      if (e.type === "supplies" && e.after !== e.before) bumpCounter(this.root, e.after > e.before, ctx);
      const link = effectLink(e, ctx.before);
      if (link) {
        const objective = link.fromObjective ? this.shared.objective(link.fromObjective) : null;
        const from = link.fromCard ? this.shared.card(link.fromCard) : objective?.querySelector(".objective-title") ?? objective;
        effectArrow(from, this.shared.card(link.toCard), link.kind, ctx, cleanups);
      }
      if (e.type === "assigned") {
        tokenImpact(this.shared.objective(e.objectiveId), this.shared.card(e.cardId), ctx, cleanups);
        this.announce(eventText(e, ctx.before));
        await wait(matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 200);
        return;
      }
      if (e.type === "region-started") {
        const nodes = [...this.root.querySelectorAll(".objective")];
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        nodes.forEach((node, i) => {
          if (node.classList.contains('main-objective')) {
            this.shared.animateObjective(node, true, ctx, cleanups, reduced ? 0 : i * 80);
          } else {
            rollObjective(node, ctx, cleanups, {opening:true,delay:reduced ? 0 : i * 80});
          }
        });
        await wait(reduced ? 160 : 480 + Math.max(0, nodes.length - 1) * 80);
        return;
      }
      if (e.type === "objective-replaced") {
        rollObjective(this.shared.objective(e.objectiveId), ctx, cleanups, {opening:true});
        await wait(matchMedia('(prefers-reduced-motion: reduce)').matches ? 160 : 480);
        return;
      }
      const text = e.type === "turn-started" ? `Tour ${e.turn} : renouvellement de la main.` : e.type === "shuffle" ? "La défausse reforme la pioche." : e.type === "defeat" ? e.reason === "hero-dead" ? "Le héros est tombé : le chapitre est perdu." : "La caravane ne peut plus poursuivre." : eventText(e, ctx.before);
      if (!text) {
        await wait(["draw", "discard"].includes(e.type) ? 90 : 10);
        return;
      }
      const card = this.shared.card(e.cardId);
      const anchor =
        (["region-completed", "voyage-completed"].includes(e.type) ? this.root.querySelector(".main-objective") : null) ??
        (["damage", "heal", "campaign-promoted"].includes(e.type) ? card : null) ??
        this.shared.objective(e.objectiveId) ??
        card?.closest(".objective") ??
        source ??
        resourcesAnchor(this.root);
      const kind = effectTone(e);
      if (e.type === "damage") this.shared.highlight(card, "damage-target", cleanups);
      if (e.type === "campaign-promoted") this.shared.highlight(card, "boost-target", cleanups);
      this.shared.highlight(
        anchor,
        kind === "damage" ? "damage" : "success",
        cleanups,
      );
      const titles = {
        "main-pressure": "Danger de la route",
        burned: "Mort de faim",
        famine: "Famine",
        damage: "−" + (e.before - e.after) + " PV",
        supplies: "Vivres " + e.before + " → " + e.after,
        preparation: "Préparatif obtenu",
        equipped: "Équipement reçu",
        recruited: "Nouveau membre",
        "support-gained": "Nouveau pouvoir",
        heal: "+" + (e.after - e.before) + " PV",
        "objective-completed": "Objectif accompli",
        "region-completed": "La route est ouverte",
        shielded: "Protection appliquée",
        protected: "Blessure évitée",
        intercepted: "Blessure interceptée",
        "threshold-increased": "Danger renforcé",
        "threshold-reduced": "Seuil abaissé",
        "supplies-lost": "Vivres perdus",
        "campaign-promoted": "Promotion",
        "turn-started": `Tour ${e.turn}`,
        shuffle: "Pioche reformée",
        defeat: ctx.before?.campaign ? "Le chapitre est perdu" : "Le voyage s’arrête",
      };
      const antagonist = e.type === "objective-completed" && ctx.before.objectives.find(o => o.id === e.objectiveId && o.kind === "antagonist");
      const subtitle = antagonist ? `${antagonist.title} : sa menace cesse.` : text;
      if (e.type === "objective-completed") celebrate(this.shared.objective(e.objectiveId), ctx, { antagonist: Boolean(antagonist) });
      const duration = ["turn-started", "shuffle"].includes(e.type) ? 220 : e.type === "region-completed" ? 380 : e.type === "objective-completed" && !antagonist ? 900 : 500;
      this.shared.caption(
        anchor,
        { title: antagonist ? "Opposition neutralisée" : titles[e.type] ?? "", subtitle },
        kind,
        cleanups,
        ctx,
        duration,
      );
      this.announce(subtitle);
      await wait(anchor ? duration : 0);
    } finally {
      for (const cleanup of cleanups) cleanup();
    }
  }
}
