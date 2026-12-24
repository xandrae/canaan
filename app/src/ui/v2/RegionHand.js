import { cardLabel } from "./names.js";
import { html, escapeHtml as esc } from "../dom.js";
import { talentLabels, powerText } from "./presenters.js";
import { tokenMarkup } from "./TokenFace.js";
import { assignedMemberPreview } from "./AssignedMemberPreview.js";
import { isGlobalPower, canPlayGlobalPower, canTargetObjective } from "./dragTargets.js";
import { bindTokenDrag } from "./TokenDrag.js";
import { minimumPowerCost } from "../../domain/v2/modifiers.js";
import { controls } from "../input/controls.js";
import { globalPowerHint } from "../input/labels.js";
let handSizeObserver;
export function RegionHand(
  state,
  { selected, onSelect, onDrag, onPlayGlobal, onDropObjective, onTargetPreview },
) {
  handSizeObserver?.disconnect();
  const el = html(
    '<section class="hand-panel" aria-label="Votre main"><div class="hand-navigation"><button class="hand-page" data-prev aria-label="Cartes précédentes">‹</button><div class="hand-cards"></div><button class="hand-page" data-next aria-label="Cartes suivantes">›</button></div></section>',
  );
  const row = el.querySelector(".hand-cards");
  const previous = el.querySelector("[data-prev]");
  const next = el.querySelector("[data-next]");
  const updateNavigation = () => {
    previous.hidden = row.scrollLeft <= 2;
    next.hidden = row.scrollWidth - row.clientWidth - row.scrollLeft <= 2;
    previous.disabled = previous.hidden;
    next.disabled = next.hidden;
  };
  previous.hidden = next.hidden = true;
  row.addEventListener("scroll", updateNavigation, { passive: true });
  row.style.setProperty(
    "--hand-count",
    String(Math.max(1, state.zones.hand.length)),
  );
  row.style.setProperty(
    "--hand-gaps",
    String(Math.max(1, state.zones.hand.length - 1)),
  );
  el.querySelector("[data-prev]").onclick = () =>
    row.scrollBy({ left: -row.clientWidth * 0.8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? "instant" : "smooth" });
  el.querySelector("[data-next]").onclick = () =>
    row.scrollBy({ left: row.clientWidth * 0.8, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? "instant" : "smooth" });
  for (const c of state.zones.hand) {
    const power = c.type === "power";
    const unavailable =
      power &&
      (state.resources.command < minimumPowerCost(state, c) ||
        (c.effects[0].type === "recall" &&
          !state.zones.discard.some((m) => m.type === "minion" && m.hp > 0)));
    const card = html(
      '<button id="v2-card-' +
        esc(c.id) +
        '" class="hand-card bronze-token ' +
        (power ? "power-card" : "") +
        (selected === c.id ? " is-selected" : "") +
        '" data-card-id="' +
        esc(c.id) +
        '" aria-pressed="' +
        (selected === c.id) +
        '" aria-label="' +
        esc(
          cardLabel(c) +
            (power
              ? ". " + powerText(c) + ". Coût " + c.commandCost
              : " · " + c.hp + "/" + c.maxHp + " PV"),
        ) +
        '" ' +
        'draggable="false"' +
        (power ? ' aria-disabled="' + unavailable + '"' : "") +
        ">" +
        tokenMarkup(state, c) +
        "</button>",
    );
    if (c.talent) card.title = talentLabels[c.talent];
    if (power)
      card.title =
        powerText(c) +
        " · Coût : " +
        c.commandCost +
        " commandement · " +
        (c.exhaustOnUse ? "Épuisé pour la région" : "Défaussé après usage");
    card.onclick = (e) => {
      if (isGlobalPower(c) && e.detail > 1) return;
      onSelect(c.id);
    };
    if (isGlobalPower(c)) {
      card.title =
        powerText(c) + " · " + globalPowerHint(controls.bindings, controls.context());
      card.ondblclick = () => onPlayGlobal?.(c.id);
      card.onkeydown = (e) => {
        if (
          state.phase === "playing" &&
          // Space ends the turn: it must not spend the power that happens to be focused.
          e.key === "Enter" &&
          !e.repeat
        ) {
          e.preventDefault();
          onPlayGlobal?.(c.id);
        }
      };
    }
    const tooltip = assignedMemberPreview(state, c, card, {
      context: "hand",
      hint: isGlobalPower(c) ? globalPowerHint(controls.bindings, controls.context()) : "",
    });
    const hideTip = () => { if (tooltip.isConnected) tooltip.hidePopover(); };
    el.append(tooltip);
    bindTokenDrag(card, {
      canStart: () => state.phase === "playing" && !unavailable && !card.closest("[inert]"),
      onStart: () => { hideTip(); onDrag(c.id); },
      onEnd: () => onDrag(null),
      targetAt: (x, y) => {
        const hit = document.elementFromPoint(x, y);
        const board = hit?.closest(".board");
        if (!board || board.closest("[inert]")) { onTargetPreview?.(null); return null; }
        if (canPlayGlobalPower(state, c))
          return { element: board, global: true, commit: () => onPlayGlobal?.(c.id) };
        const element = hit.closest(".objective");
        const objective = state.objectives.find((o) => element?.id === "objective-" + o.id);
        onTargetPreview?.(objective?.id ?? null, c.id);
        return objective && canTargetObjective(state, c, objective)
          ? { element, commit: () => onDropObjective?.(objective.id, c.id) }
          : null;
      },
    });
    row.append(card);
  }
  if (!state.zones.hand.length)
    row.append(
      html(
        '<p class="empty-hand">Vos membres sont engagés. Terminez le tour pour poursuivre.</p>',
      ),
    );
  handSizeObserver = new ResizeObserver(() => {
    requestAnimationFrame(() => {
      if (!row.isConnected) return;
      const cards = [...row.querySelectorAll(":scope > .bronze-token")];
      row.classList.toggle("has-overlap", cards.some((card, index) => index > 0 &&
        card.getBoundingClientRect().left < cards[index - 1].getBoundingClientRect().right - 1));
      updateNavigation();
    });
  });
  handSizeObserver.observe(row);
  return el;
}
