import { html, escapeHtml as esc } from "../dom.js";
import { icon } from "../icons.js";
import { conditionText } from "./presenters.js";
import { rewardDescriptors } from "./RewardIcons.js";

/** Top-layer explanations stay outside the fixed board layout. */
export function explain(button, text, id) {
  const tip = html(`<span id="${esc(id)}" class="reward-tooltip objective-signal-tooltip" role="tooltip" popover="auto">${esc(text)}</span>`);
  button.setAttribute("aria-label", text);
  button.setAttribute("aria-describedby", id);
  button.title = "";
  const show = () => {
    if (!tip.isConnected) return;
    tip.showPopover();
    const r = button.getBoundingClientRect(), box = tip.getBoundingClientRect();
    tip.style.left = Math.max(8, Math.min(innerWidth - box.width - 8, r.left + r.width / 2 - box.width / 2)) + "px";
    tip.style.top = Math.max(8, r.top > box.height + 16 ? r.top - box.height - 8 : Math.min(innerHeight - box.height - 8, r.bottom + 8)) + "px";
  };
  button.onmouseenter = button.onfocus = show;
  button.onmouseleave = () => { if (document.activeElement !== button) tip.hidePopover(); };
  button.onblur = () => tip.hidePopover();
  button.onclick = (event) => { event.stopPropagation(); show(); };
  return tip;
}

export function approachSignals(element, objective, turn) {
  if (!objective.approaches || objective.approachId) return;
  const text = objective.approaches.map(a =>
    `${a.name} : ${conditionText(a.condition, objective)}. ${rewardDescriptors(a, turn).map(r => r.text).join(" ")}${a.suppliesCost ? ` Coût : ${a.suppliesCost} vivre(s).` : ""}${a.successDamage ? ` À la réussite : ${a.successDamage} blessure(s) à répartir.` : ""}`,
  ).join("\n\n");
  for (const [index, operator] of [...element.querySelectorAll(".objective-rule .threshold-operator")].entries()) {
    if (operator.textContent !== "OU") continue;
    const button = html('<button type="button" class="threshold-operator approach-or">OU</button>');
    operator.replaceWith(button);
    element.append(explain(button, `Choisissez une approche ; leurs gains ne se cumulent pas.\n\n${text}`, `approach-${objective.id}-${index}`));
  }
  element.classList.add("has-approach-choice");
}

// When a danger strikes, drawn as a small sign on its seal (see the Symboles page of the rules).
export const DANGER_TRIGGERS = Object.freeze({
  everyturn: "À chaque tour",
  incomplete: "Si le lieu reste incomplet",
});
// Whom a danger strikes, drawn as a second small sign (lower left). Robust and fragile
// mean the current PV, as in the rules.
export const DANGER_TARGETS = Object.freeze({
  robust: "Le plus robuste du groupe (le plus de PV)",
  fragile: "Le plus fragile du groupe (le moins de PV)",
  random: "Un membre au hasard, dans toute la caravane",
  group: "Le groupe : blessures à répartir entre ses membres",
  entry: "Le membre que vous posez",
});
const TARGET_OF = { "site-danger": "robust", damage: "robust", "occupied-damage": "robust", "hold-damage": "robust", "random-member-damage": "random" };
const TRIGGER_OF = { "site-danger": "incomplete", damage: "incomplete", "occupied-damage": "everyturn", "random-member-damage": "everyturn" };

/** What a local danger shows: its drawing, its value and when it strikes (pure, tested). */
export function dangerSignal(objective) {
  const t = objective.threat;
  if (t) {
    if (t.type === "increase-threshold") return { symbol: "hourglass", value: "+1", text: objective.threatLabel };
    const target = t.type === "site-danger" && t.target === "fragile" ? "fragile" : TARGET_OF[t.type];
    return { symbol: "wound", value: t.type === "main-danger" ? "" : `−${t.amount ?? 1}`, trigger: TRIGGER_OF[t.type], target, text: objective.threatLabel };
  }
  if (objective.successDamage) return { symbol: "wound", value: `−${objective.successDamage}`, target: "group", text: `À la réussite : répartir ${objective.successDamage} blessure(s) sur les participants.` };
  if (objective.threatLabel) {
    if (objective.pressure === "doubt") return { symbol: "hourglass", value: "+1", text: objective.threatLabel };
    if (objective.globalThreat) return { symbol: "wound", value: "−1", trigger: "everyturn", target: "robust", text: objective.threatLabel };
    return { symbol: "scout", value: "", text: objective.threatLabel, safe: true };
  }
  return null;
}

export function threatSignals(objective, ready) {
  const row = html('<span class="objective-threat-signals" role="group" aria-label="Dangers et effets du lieu"></span>');
  const benefits = html('<span class="objective-safe-signals"></span>');
  const dangers = html('<span class="objective-danger-signals"></span>');
  row.append(benefits, dangers);
  const signals = [];
  if (ready) signals.push({ symbol: "shield", value: "✓", text: "Prêt à résoudre : les conditions de l’objectif sont remplies.", safe: true });
  else {
    const danger = dangerSignal(objective);
    if (danger) signals.push(danger);
  }
  if (objective.alarm && !objective.alarmFired) {
    for (const effect of objective.alarm.effects ?? []) signals.push({
      symbol: effect.type === "lose-supplies" ? "vivres" : "wound",
      value: `−${effect.amount ?? 1}`,
      deadline: objective.bornTurn + objective.alarm.after,
      text: `Fin du tour ${objective.bornTurn + objective.alarm.after} : ${objective.alarm.label}. ${objective.alarm.shortLabel ?? ""}`,
    });
  }
  for (const [index, s] of signals.entries()) {
    const b = html(`<button type="button" class="objective-threat-icon${s.safe ? " is-safe" : ""}${s.deadline != null ? " has-deadline" : ""}">${icon(s.symbol)}<b>${esc(s.value)}</b>${s.deadline != null ? `<span class="threat-deadline-badge" aria-hidden="true">${icon("hourglass")}<b>${esc(String(s.deadline))}</b></span>` : ""}${s.trigger ? `<span class="threat-trigger is-${s.trigger}" aria-hidden="true">${icon(s.trigger)}</span>` : ""}${s.target ? `<span class="threat-target is-${s.target}" aria-hidden="true">${icon("target-" + s.target)}</span>` : ""}</button>`);
    const when = (s.trigger ? `${DANGER_TRIGGERS[s.trigger]}. ` : "") + (s.target ? `Cible : ${DANGER_TARGETS[s.target].charAt(0).toLowerCase()}${DANGER_TARGETS[s.target].slice(1)}. ` : "");
    (s.safe ? benefits : dangers).append(b, explain(b, when + (s.text ?? "Voir le détail du lieu."), `threat-${objective.id}-${index}`));
  }
  return row;
}
