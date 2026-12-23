import { requireRule, integer } from "../errors.js";
import { random, shuffle } from "../../random.js";
import { allMembers, findCard, moveCard } from "../zones.js";
import { scopeKey } from "../modifiers.js";
export function recoverCard(ctx, card) {
  if (ctx.state.phase === "resolving") {
    ctx.state.pendingRecoveries ??= [];
    if (!ctx.state.pendingRecoveries.includes(card.id))
      ctx.state.pendingRecoveries.push(card.id);
    return;
  }
  moveCard(ctx.state, card.id, { zone: "hand" });
  ctx.emit("recall", { cardId: card.id });
}
export const cardEffects = {
  draw(ctx, e) {
    integer(e.count, "Pioche");
    for (let i = 0; i < e.count; i++) {
      if (!ctx.state.zones.deck.length && ctx.state.zones.discard.length) {
        const reserved = new Set(ctx.state.pendingRecoveries ?? []);
        ctx.state.zones.deck = ctx.state.zones.discard.filter(
          (c) => !reserved.has(c.id),
        );
        ctx.state.zones.discard = ctx.state.zones.discard.filter((c) =>
          reserved.has(c.id),
        );
        shuffle(ctx.state, ctx.state.zones.deck);
        ctx.emit("shuffle");
      }
      const card = ctx.state.zones.deck[0];
      if (!card) break;
      moveCard(ctx.state, card.id, { zone: "hand" });
      ctx.emit("draw", { cardId: card.id });
    }
  },
  recall(ctx, e) {
    integer(e.count, "Rappel");
    const pool = ctx.state.zones.discard.filter((c) => c.type === "minion" && c.hp > 0);
    const cards = [];
    while (cards.length < e.count && pool.length) {
      const at = ctx.state.recallRandom ? Math.floor(random(ctx.state) * pool.length) : 0;
      cards.push(...pool.splice(at, 1));
    }
    requireRule(cards.length > 0, "Aucun membre à rappeler.");
    for (const card of cards) {
      recoverCard(ctx, card);
    }
  },
  boost(ctx, e) {
    integer(e.amount, "Renforcement", 1);
    scopeKey(ctx.state, e.duration);
    const objective = ctx.state.objectives.find(
      (o) => o.id === e.objectiveId && o.status === "active",
    );
    requireRule(objective?.attached.length, "Choisissez un objectif occupé.");
    requireRule(
      ["guerre", "science", "travail"].includes(e.domain),
      "Domaine inconnu.",
    );
    for (const card of objective.attached) {
      ctx.state.modifiers.push({
        id: `modifier-${ctx.state.nextId++}`,
        cardId: card.id,
        domain: e.domain,
        amount: e.amount,
        duration: e.duration,
      });
      ctx.emit("boost", {
        cardId: card.id,
        objectiveId: objective.id,
        domain: e.domain,
        amount: e.amount,
      });
    }
  },
  "random-member-damage"(ctx, e) {
    integer(e.amount, "Blessure", 1);
    const members = allMembers(ctx.state).filter(
      (c) => c.hp > 0 && c.status !== "exhausted",
    );
    if (!members.length) return;
    const card = members[Math.floor(random(ctx.state) * members.length)];
    const location = findCard(ctx.state, card.id);
    ctx.emit("main-pressure", {
      objectiveId: e.sourceObjectiveId,
      cardId: card.id,
    });
    ctx.prepend([
      {
        type: "damage",
        amount: e.amount,
        cardId: card.id,
        objectiveId: location.objectiveId,
      },
    ]);
  },
  damage(ctx, e) {
    integer(e.amount, "Blessure", 1);
    const objective = ctx.state.objectives.find((o) => o.id === e.objectiveId);
    const card = e.cardId
      ? findCard(ctx.state, e.cardId)?.card
      : [...(objective?.attached ?? [])].sort((a, b) => b.hp - a.hp)[0];
    if (!card) return;
    if (e.boardOnly && !objective?.attached.some(c => c.id === card.id && c.hp > 0)) return;
    requireRule(card.type === "minion", "Cible de blessure invalide.");
    const token = ctx.state.nextId++;
    ctx.prepend([
      {
        type: "apply-damage",
        cardId: card.id,
        amount: e.amount,
        objectiveId: e.objectiveId,
        token,
        boardOnly: e.boardOnly, source: e.source,
      },
    ]);
    ctx.emit("damage-requested", {
      cardId: card.id,
      objectiveId: e.objectiveId,
      amount: e.amount,
      token, source: e.source,
    });
  },
  "apply-damage"(ctx, e) {
    const card = findCard(ctx.state, e.cardId)?.card;
    if (!card) return;
    if (e.boardOnly && !ctx.state.objectives.some(o => o.id === e.objectiveId && o.attached.some(c => c.id === card.id && c.hp > 0))) return;
    let amount = Math.max(0, e.amount - (e.prevented ?? 0));
    if (amount && card.shield) {
      card.shield--;
      amount--;
      ctx.emit("protected", { cardId: card.id, objectiveId: e.objectiveId, source: e.source, protection: "shield" });
    }
    if (!amount) return;
    const before = card.hp;
    card.hp = Math.max(0, card.hp - amount);
    ctx.emit("damage", { cardId: card.id, before, after: card.hp, objectiveId: e.objectiveId, source: e.source });
    if (!card.hp) {
      moveCard(ctx.state, card.id, { zone: "exhausted" });
      card.status = "exhausted";
      ctx.emit("exhausted", { cardId: card.id });
    }
  },
  heal(ctx, e) {
    integer(e.amount, "Soin", 1);
    const found = findCard(ctx.state, e.cardId);
    requireRule(
      found?.card.type === "minion" && found.zone !== "exhausted",
      "Membre vivant requis.",
    );
    const before = found.card.hp;
    found.card.hp = Math.min(found.card.maxHp, before + e.amount);
    ctx.emit("heal", { cardId: e.cardId, before, after: found.card.hp });
  },
};
