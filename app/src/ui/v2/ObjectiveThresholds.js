import { escapeHtml as esc } from "../dom.js";
import { icon } from "../icons.js";
import { score } from "./presenters.js";

/** Keep the condition tree and live score; only its visual presentation changes. */
export function objectiveThresholds(state, objective, condition = objective.condition) {
  if (condition.type === "all" || condition.type === "any") {
    const join = `<span class="threshold-operator">${condition.type === "all" ? "ET" : "OU"}</span>`;
    return condition.rules.map((child) => {
      const content = objectiveThresholds(state, objective, child);
      return child.type === "all" || child.type === "any" ? `(${content})` : content;
    }).join(join);
  }
  if (condition.type === "hold") {
    return objectiveThresholds(state, objective, condition.rule) +
      `<span class="threshold-operator">ET</span><span class="threshold-neutral">${icon("hourglass")} ${objective.holdCount ?? 0}/${condition.turns}</span>`;
  }
  const n = score(state, { ...objective, condition });
  // A part already reached is ticked; the parts still missing stay plain.
  const met = n.ratio >= 1;
  const tick = met ? '<i class="threshold-tick" aria-hidden="true">✓</i>' : "";
  const said = esc(n.text + (met ? " · atteint" : " · à atteindre"));
  const state_ = met ? " is-met" : " is-missing";
  if (condition.type === "domain") {
    return `<span class="threshold-domain threshold-${esc(condition.domain)}${state_}" role="img" aria-label="${said}" title="${said}">${icon(condition.domain)}<b>${n.value}/${n.displayMax ?? n.max}</b>${tick}</span>`;
  }
  if (condition.type === "members" || condition.type === "hp") {
    return `<span class="threshold-neutral${state_}" role="img" aria-label="${said}" title="${said}">${icon(condition.type === "hp" ? "hp" : "recruit")}<b>${n.value}/${n.displayMax ?? n.max}</b>${tick}</span>`;
  }
  return `<span class="threshold-neutral${state_}" title="${said}">${esc(n.text)}${tick}</span>`;
}
