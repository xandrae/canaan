import { cardLabel } from "./names.js";
import { tokenMarkup } from "./TokenFace.js";
import { html, escapeHtml as esc } from "../dom.js";
import { findCard } from "../../domain/v2/zones.js";

/**
 * Lecture des présages: the top cards of the deck to put in order. The rules still ask for
 * one position at a time; the screen shows every position at once, then gives the order in a row.
 * Returns null when the decision is not an omen reading.
 */
export function omenOffer(state, decision) {
  const options = decision?.options ?? [];
  if (!options.length || !options.every((o) => o.effects?.some((e) => e.type === "order-deck"))) return null;
  const first = options[0].effects.find((e) => e.type === "order-deck");
  const placed = (first.ordered ?? []).slice(0, -1);
  const cards = options.map((o) => findCard(state, o.cardId ?? o.id)?.card);
  if (cards.some((c) => !c)) return null;
  return { placed: placed.map((id) => findCard(state, id)?.card).filter(Boolean), cards };
}

/** onOrder(ids): the cards still to place, from the next one drawn to the last. */
export function OmenChoices(state, offer, onOrder) {
  const total = offer.placed.length + offer.cards.length;
  const slots = Array(offer.cards.length).fill(null);
  const el = html(
    '<section class="omen-choice"><p class="eyebrow">Lecture des présages</p><h2>Ordonner la pioche</h2>' +
      "<p>Glissez chaque carte sur une position, ou cliquez-la pour la poser sur la première libre. Cliquez une carte posée pour la reprendre.</p>" +
      '<ol class="omen-slots"></ol><div class="omen-pool" aria-label="Cartes à placer"></div>' +
      '<div class="card-choice-actions"><button type="button" class="primary-button omen-give"></button></div></section>',
  );
  const slotList = el.querySelector(".omen-slots"), pool = el.querySelector(".omen-pool"), give = el.querySelector(".omen-give");
  const tokens = new Map(offer.cards.map((card) => {
    const b = html(
      '<button type="button" class="hand-card bronze-token omen-card' + (card.type === "power" ? " power-card" : "") +
        '" data-omen="' + esc(card.id) + '">' + tokenMarkup(state, card) + "</button>",
    );
    b.onclick = () => {
      if (dragged) return;
      slots.includes(card.id) ? take(card.id) : put(card.id, slots.indexOf(null));
    };
    drag(b, card.id);
    return [card.id, { card, b }];
  }));
  for (const [i, card] of offer.placed.entries()) {
    slotList.append(html(
      '<li class="omen-slot is-fixed"><span class="omen-rank">' + (i + 1) + '</span><div class="hand-card bronze-token omen-card">' +
        tokenMarkup(state, card) + "</div></li>",
    ));
  }
  const holders = slots.map((_, i) => {
    const rank = offer.placed.length + i + 1;
    const li = html(
      '<li class="omen-slot"><span class="omen-rank">' + rank + '</span><div class="omen-hole">' +
        (rank === 1 ? "pioché en premier" : rank === total ? "pioché en dernier" : "ensuite") + "</div></li>",
    );
    slotList.append(li);
    return li;
  });

  /**
   * The card follows the pointer (mouse, pen or finger) and lands where it is released:
   * on a position, or back among the cards to place. A short press stays a click.
   */
  let dragged = false;
  function drag(b, id) {
    b.addEventListener("pointerdown", (down) => {
      if (down.button !== 0) return;
      dragged = false;
      let target = null;
      const under = (event) => document.elementsFromPoint(event.clientX, event.clientY).filter((node) => !b.contains(node))
        .map((node) => node.closest?.(".omen-slot:not(.is-fixed), .omen-pool")).find(Boolean) ?? null;
      const move = (event) => {
        const dx = event.clientX - down.clientX, dy = event.clientY - down.clientY;
        if (!dragged && Math.hypot(dx, dy) < 6) return;
        if (!dragged) {
          dragged = true;
          b.classList.add("is-dragged");
        }
        b.style.translate = dx + "px " + dy + "px";
        const now = under(event);
        if (now !== target) {
          target?.classList.remove("is-target");
          target = now;
          target?.classList.add("is-target");
        }
      };
      const up = () => {
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", up);
        removeEventListener("pointercancel", up);
        b.classList.remove("is-dragged");
        b.style.translate = "";
        target?.classList.remove("is-target");
        if (!dragged) return;
        const at = holders.indexOf(target);
        if (at >= 0) put(id, at);
        else if (target === pool) take(id);
        // The click that follows the release must not move the card again.
        setTimeout(() => (dragged = false));
      };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", up);
    });
  }

  /** Lays a card on a position; the card already there swaps with it. */
  function put(id, at) {
    if (at < 0) return;
    const from = slots.indexOf(id);
    if (from >= 0) slots[from] = slots[at];
    else if (slots[at]) slots[at] = null;
    slots[at] = id;
    // With one card left in hand, it can only take the last free place.
    const left = [...tokens.keys()].filter((k) => !slots.includes(k));
    if (left.length === 1 && slots.filter((s) => s === null).length === 1) slots[slots.indexOf(null)] = left[0];
    paint();
  }
  function take(id) {
    const at = slots.indexOf(id);
    if (at >= 0) slots[at] = null;
    paint();
  }
  function paint() {
    for (const [i, li] of holders.entries()) {
      const id = slots[i];
      li.classList.toggle("is-filled", Boolean(id));
      li.querySelector(".omen-hole").hidden = Boolean(id);
      if (id) li.append(tokens.get(id).b);
    }
    for (const [id, { b, card }] of tokens) {
      if (!slots.includes(id)) pool.append(b);
      const at = slots.indexOf(id);
      b.setAttribute("aria-label", cardLabel(card) + (at >= 0 ? " · position " + (offer.placed.length + at + 1) + ", cliquer pour la reprendre" : " · placer sur la première position libre"));
    }
    pool.hidden = slots.every(Boolean);
    const done = slots.every(Boolean);
    give.textContent = done ? "Valider cet ordre →" : "Placez toutes les cartes";
    give.disabled = !done;
  }
  give.onclick = () => {
    give.disabled = true;
    onOrder(slots.slice(0, -1));
  };
  paint();
  return el;
}
