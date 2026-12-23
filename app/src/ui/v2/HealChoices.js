import { cardLabel } from "./names.js";
import { tokenMarkup } from "./TokenFace.js";
import { html, escapeHtml as esc } from "../dom.js";
import { findCard } from "../../domain/v2/zones.js";

/**
 * Care to share (« 4 soins, maximum 2 par membre »). The rules still give one point at a
 * time; the screen lets the player share them all at once, then gives them in a row.
 * Returns null when the decision is not a share of care.
 */
export function healOffer(state, decision) {
  const heals = decision?.options.filter((o) => o.effects?.some((e) => e.type === "heal-offer")) ?? [];
  if (!heals.length) return null;
  const first = heals[0].effects.find((e) => e.type === "heal-offer");
  const cap = first.perMemberCap ?? 2;
  const members = heals.map((o) => {
    const next = o.effects.find((e) => e.type === "heal-offer");
    const card = findCard(state, o.cardId ?? o.id)?.card;
    const given = (next.allocations?.[o.id] ?? 1) - 1;
    const most = card ? Math.min(cap - given, card.maxHp - card.hp) : 0;
    return { id: o.id, card, most };
  }).filter((m) => m.card && m.most > 0);
  if (!members.length) return null;
  return { remaining: first.remaining + 1, cap, members, canSkip: decision.options.some((o) => o.id === "skip") };
}

/** onGive(ids): one id per point of care, in the order they are given. */
export function HealChoices(state, offer, onGive) {
  const counts = new Map(offer.members.map((m) => [m.id, 0]));
  const total = () => [...counts.values()].reduce((a, b) => a + b, 0);
  const el = html(
    '<section class="heal-choice"><p class="eyebrow">Répartir les soins</p><h2>' +
      offer.remaining + " soin" + (offer.remaining > 1 ? "s" : "") + " à donner</h2>" +
      "<p>Au plus " + offer.cap + " par membre. Cliquez sur un membre pour lui donner un soin, − pour le reprendre.</p>" +
      '<div class="heal-members"></div>' +
      '<p class="heal-left" aria-live="polite"></p>' +
      '<div class="card-choice-actions"><button type="button" class="primary-button heal-give"></button></div></section>',
  );
  const grid = el.querySelector(".heal-members");
  const rows = offer.members.map((m) => {
    const row = html(
      '<div class="heal-member" data-heal="' + esc(m.id) + '">' +
        '<button type="button" class="hand-card bronze-token heal-add" aria-label="Soigner ' + esc(cardLabel(m.card)) + '">' + tokenMarkup(state, m.card) + "</button>" +
        '<span class="heal-hp"></span>' +
        '<span class="heal-count"><button type="button" class="quiet-button heal-remove" aria-label="Reprendre un soin">−</button><b></b>' +
        '<button type="button" class="quiet-button heal-plus" aria-label="Donner un soin">+</button></span></div>',
    );
    const add = () => change(m, 1), remove = () => change(m, -1);
    row.querySelector(".heal-add").onclick = add;
    row.querySelector(".heal-plus").onclick = add;
    row.querySelector(".heal-remove").onclick = remove;
    grid.append(row);
    return { m, row };
  });
  const give = el.querySelector(".heal-give");
  function change(m, step) {
    const now = counts.get(m.id) + step;
    if (now < 0 || now > m.most || (step > 0 && total() >= offer.remaining)) return;
    counts.set(m.id, now);
    paint();
  }
  function paint() {
    const left = offer.remaining - total();
    for (const { m, row } of rows) {
      const n = counts.get(m.id);
      const hp = m.card.hp + n;
      row.classList.toggle("is-healed", n > 0);
      row.querySelector(".heal-hp").innerHTML =
        "<b>" + hp + "</b> / " + m.card.maxHp + " PV" + (n ? ' <em>+' + n + "</em>" : "");
      row.querySelector(".heal-count b").textContent = n;
      row.querySelector(".heal-remove").disabled = n === 0;
      const full = n >= m.most || left === 0;
      row.querySelector(".heal-plus").disabled = full;
      row.querySelector(".heal-add").disabled = full;
    }
    const room = offer.members.reduce((a, m) => a + m.most - counts.get(m.id), 0);
    el.querySelector(".heal-left").textContent = left === 0
      ? "Tous les soins sont donnés."
      : room === 0
        ? "Plus personne ne peut en recevoir."
        : left + " soin" + (left > 1 ? "s" : "") + " encore à donner" + (offer.canSkip ? " ; ceux qui ne sont pas donnés sont perdus." : ".");
    give.textContent = total() ? "Soigner (" + total() + ") →" : "Ne pas soigner →";
    give.disabled = !total() && !offer.canSkip;
  }
  give.onclick = () => {
    give.disabled = true;
    onGive(rows.flatMap(({ m }) => Array(counts.get(m.id)).fill(m.id)));
  };
  paint();
  return el;
}
