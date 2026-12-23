import { mainDangerSummary, mainDangerParts } from '../../domain/v2/region/objective-dangers.js';
import { objectiveName, cardLabel } from "./names.js";
import { html, escapeHtml as esc } from "../dom.js";
import { assignedMemberPreview } from "./AssignedMemberPreview.js";
import { objectivePreview } from "./ObjectivePreview.js";
import { cardArtStyle, illustrationStyle, objectiveIllustrationKey } from "../../infrastructure/illustrations.js";
import { conditionText, score, talentLabels } from "./presenters.js";
import { canTargetObjective, canPlayGlobalPower } from "./dragTargets.js";
import { icon } from "../icons.js";
import { objectiveType, preparationLegend, preparationEffect } from "./objectiveTypes.js";
import { approachSignals, threatSignals, DANGER_TARGETS } from "./ObjectiveSignals.js";
import { RewardIcons } from "./RewardIcons.js";
import { fitPlaceArt } from "./placeArt.js";
import { objectiveThresholds } from "./ObjectiveThresholds.js";
// A mouse (or pen) can pass over things; a finger cannot.
const canHover = () => globalThis.matchMedia?.("(hover: hover) and (pointer: fine)").matches ?? true;
export function RegionBoard(
  s,
  engine,
  {
    selected,
    onAssign,
    onInspect,
    onPay,
    onDragPreview,
    onDetails,
    onGlobalDrop,
  },
) {
  const board = html(
    '<section class="board" aria-label="Plateau et objectifs"><div class="main-slot"></div><div class="secondary-grid"></div></section>',
  );
  board.dataset.region = s.region.id;
  if (s.campaign) board.classList.add("campaign-board");
  board.ondragover = (e) => {
    const card = s.zones.hand.find((c) => c.id === onDragPreview());
    if (!canPlayGlobalPower(s, card)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    board.classList.add("is-global-over");
  };
  board.ondragenter = board.ondragover;
  board.ondragleave = (e) => {
    if (!board.contains(e.relatedTarget))
      board.classList.remove("is-global-over");
  };
  board.ondrop = (e) => {
    board.classList.remove("is-global-over");
    const id = e.dataTransfer.getData("text/plain"),
      card = s.zones.hand.find((c) => c.id === id);
    if (!canPlayGlobalPower(s, card)) return;
    e.preventDefault();
    e.stopPropagation();
    onGlobalDrop?.(id);
  };
  for (const [index, original] of s.objectives.entries()) {
    const display = original.kind === "antagonist" && original.status === "completed"
      ? { ...original, threatLabel: "Opposition neutralisée : sa menace ne s’applique plus.", threat: null, globalThreat: false }
      : original;
    const o = display.dangers ? {...display, threatLabel:mainDangerSummary(s, display)} : display;
    const main = o.kind === "main",
      ready = o.status === "active" && engine.evaluate(s, o),
      n = score(s, o),
      card = s.zones.hand.find((c) => c.id === selected);
    const possible = canTargetObjective(s, card, o);
    const type = objectiveType(o);
    // The exceptional is marked by a gold star, whatever its reward (it used to borrow the basket).
    const mark = o.exceptional ? { id: "exceptional", icon: "star", label: "Exceptionnel" } : { ...type, icon: type.id };
    const objective = html(
      '<article class="objective ' +
        (main ? "main-objective" : "secondary-objective") + (o.kind === "antagonist" ? " antagonist-objective" : "") +
        (ready ? " is-ready" : "") +
        (o.status === "completed" ? " v2-completed" : "") +
        (o.exceptional ? " is-exceptional" : "") +
        (o.alarm ? " has-alarm" : "") +
        (o.reinforcements ? " has-escalation" : "") +
        '" id="objective-' +
        esc(o.id) +
        '" data-region="' + esc(s.region.id) + '"><button class="v2-objective-info" data-info aria-label="Détails de ' +
        esc(objectiveName(s.region, o)) +
        '">i</button><div class="objective-landscape scene-' +
        index +
        '" style="' + illustrationStyle(objectiveIllustrationKey(s.region.id, o)) + '"></div><div class="objective-content"><div class="objective-title">' +
        (main
          ? ""
          : '<span role="img" class="objective-type-mark type-' +
            esc(mark.id) +
            '" title="' +
            esc(mark.label) +
            '" aria-label="Type : ' +
            esc(mark.label) +
            '">' +
            icon(mark.icon) +
            "</span>") +
        '<div><small class="objective-type-label type-' +
        esc(type.id) +
        '">' +
        (main ? "Route principale" : o.kind === "antagonist" ? "Antagoniste · facultatif" : o.exceptional ? "Exceptionnel · facultatif" : esc(o.approachName ?? type.label)) +
        "</small><h2>" +
        esc(objectiveName(s.region, o)) +
        '</h2></div></div><div class="objective-progress"><span>' +
        esc(n.label) +
        "</span><strong>" +
        n.value +
        (n.percent ? " <span>%" : " <span>/ " + (n.displayMax ?? n.max)) +
        '</span></strong></div><progress style="--progress-segments:' + (n.percent ? 10 : Math.max(1, Math.ceil(n.max))) + '" max="' +
        1 +
        '" value="' +
        n.ratio +
        '" aria-valuetext="' +
        esc(n.text) +
        '" aria-label="Progression de ' +
        esc(objectiveName(s.region, o)) +
        '"></progress><p class="objective-rule">' +
        (main && o.condition.type === "total" ? "" : main && !(s.campaign && o.condition.type === "all") ? esc(n.text) : objectiveThresholds(s, o)) +
        '</p><p class="objective-reward">' +
        (main
          ? preparationLegend(s, o) +
            (o.threatLabel
              ? '<span class="main-pressure-label">' +
                (o.dangers
                  ? mainDangerParts(s, o)
                      .map((p) => (p.target ? '<span class="main-danger-target is-' + p.target + '" role="img" title="' + esc(DANGER_TARGETS[p.target]) + '" aria-label="' + esc(DANGER_TARGETS[p.target]) + '">' + icon("target-" + p.target) + "</span>" : "") + esc(p.text))
                      .join(" · ")
                  : esc(o.threatLabel)) +
                "</span>"
              : "")
          : "") +
        "</p>" +
        (main
          ? ""
          : '<p class="v2-threat' +
            (ready ? " v2-ready-label" : "") +
            '">' +
            esc(ready ? "Prêt à résoudre" : (o.threatLabel ?? "")) +
            (o.alarm && !o.alarmFired ? `<small class="objective-alarm">Fin T${o.bornTurn + o.alarm.after} : ${esc(o.alarm.shortLabel ?? o.alarm.label)}</small>` : "") +
            "</p>") +
        '<div class="attached-members" role="group" aria-label="Membres affectés"></div><button class="objective-target" data-objective="' +
        esc(o.id) +
        '" aria-label="Affecter à ' +
        esc(objectiveName(s.region, o)) +
        '" ' +
        (!possible ? "disabled" : "") +
        "></button>" +
        (o.payment && !o.paid && o.status === "active"
          ? '<button class="v2-payment" data-pay aria-label="Offrir 2 vivres à l’autel" ' +
            (s.phase !== "playing" || s.resources.supplies < o.payment
              ? "disabled"
              : "") +
            ">Offrir 2 vivres</button>"
          : "") +
        "</div></article>",
    );
    if (!main) {
      const notes = [o.ward ? "Prochaine menace déjà écartée" : "", o.divertedTurn === s.turn ? "Diversion ce tour" : "", o.prepared ? "Préparé" : "", o.alarm && !o.alarmFired ? `Danger T${o.bornTurn + o.alarm.after}` : ""].filter(Boolean);
      if (notes.length) objective.querySelector(".objective-type-label").title = notes.join(" · ");
      objective.classList.toggle("has-ward", Boolean(o.ward || o.divertedTurn === s.turn));
      // A place whose preparation serves the principal says so under its name.
      const principal = s.objectives.find((x) => x.kind === "main");
      const serves = (o.rewards ?? []).filter((r) => r.type === "preparation").map((r) => preparationEffect(principal, r.tag)).filter(Boolean);
      if (serves.length) {
        const text = "Principal : " + serves.join(", ");
        objective.classList.add("serves-main");
        objective.querySelector(".objective-title > div").append(html('<span class="main-link" title="' + esc(text + " (facultatif)") + '">' + icon("route") + "<span>" + esc(text) + "</span></span>"));
      }
    }
    if (!main) {
      if (!o.approaches || o.approachId) objective.querySelector(".objective-reward").append(RewardIcons(o, s.turn));
      approachSignals(objective, o, s.turn);
      objective.querySelector(".v2-threat").replaceChildren(threatSignals(o, ready));
      const content = objective.querySelector(".objective-content");
      const rewards = content.querySelector(".objective-reward");
      const threats = content.querySelector(".v2-threat");
      rewards.append(threats.querySelector(".objective-safe-signals"));
      const effects = html('<div class="objective-effects" role="group" aria-label="Bonus à gauche, dangers à droite"></div>');
      content.insertBefore(effects, rewards);
      effects.append(rewards, threats);
      if (o.kind === "antagonist" && o.status === "completed") {
        objective.classList.add("antagonist-neutralized");
        threats.replaceChildren(html('<span class="neutralized-label">✓ Menace neutralisée</span>'));
        rewards.querySelector(".objective-safe-signals")?.replaceChildren();
      }
    }
    const group = objective.querySelector(".attached-members");
    group.style.setProperty(
      "--member-count",
      String(Math.max(1, o.attached.length)),
    );
    group.style.setProperty(
      "--member-gaps",
      String(Math.max(1, o.attached.length - 1)),
    );
    objective.title =
      conditionText(o.condition, o) +
      "\n" +
      (o.threatLabel ?? "") +
      "\n" +
      (o.rewardLabel ?? "");
    for (const c of o.attached) {
      const token = html(
        '<button class="member-token' + (c.hp < c.maxHp ? ' is-wounded' : '') + '" data-member-id="' +
          esc(c.id) +
          '" style="' +
          cardArtStyle(c) +
          '" aria-label="Voir ' +
          esc(cardLabel(c)) +
          '" title="' +
          esc(cardLabel(c) + (c.talent ? " · " + talentLabels[c.talent] : "")) +
          '"><span>' +
          c.hp +
          " PV" +
          (c.shield ? " ◇" : "") +
          "</span></button>",
      );
      token.onclick = () => onInspect(c);
      objective.append(assignedMemberPreview(s, c, token));
      objective.querySelector(".attached-members").append(token);
    }
    const heading = objective.querySelector(".objective-title h2");
    const name = html('<button type="button" class="objective-name-details"></button>');
    name.textContent = objectiveName(s.region, o);
    heading.replaceChildren(name);
    objective.append(objectivePreview(s, o, name));
    // With a mouse, passing over the name shows everything: no second sheet to open.
    // On a touch screen (no hover), a tap on the name or on « i » opens the sheet.
    name.onclick = event => { event.stopPropagation(); if (!canHover()) onDetails(o); };
    objective.querySelector("[data-info]").onclick = () => onDetails(o);
    objective.querySelector(".objective-target").onclick = () => onAssign(o.id);
    objective
      .querySelector("[data-pay]")
      ?.addEventListener("click", () => onPay(o.id));
    objective.ondragover = (e) => {
      const dragged = s.zones.hand.find((c) => c.id === onDragPreview());
      if (!canTargetObjective(s, dragged, o)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      objective.classList.add("is-over");
    };
    objective.ondragenter = objective.ondragover;
    objective.ondragleave = (e) => {
      if (!objective.contains(e.relatedTarget))
        objective.classList.remove("is-over");
    };
    objective.ondrop = (e) => {
      e.preventDefault();
      objective.classList.remove("is-over");
      const id = e.dataTransfer.getData("text/plain");
      if (
        canTargetObjective(
          s,
          s.zones.hand.find((c) => c.id === id),
          o,
        )
      )
        onAssign(o.id, id);
    };
    board
      .querySelector(main || o.kind === "antagonist" ? ".main-slot" : ".secondary-grid")
      .append(objective);
  }
  fitPlaceArt(board.querySelector(".secondary-grid"));
  return board;
}
