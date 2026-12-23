import { html, escapeHtml as esc } from "../dom.js";
import { CAMPAIGN_REGIONS, CAMPAIGN_CHAPTERS, CAMPAIGN_RETURN_PATH, CAMPAIGN_CONFRONTATIONS, CAMPAIGN_DIFFICULTIES, campaignPlayableCount, campaignFactLines, campaignAntagonistTitle } from "../../content/v2/campaign.js";
import { conditionText } from "./presenters.js";
import { mainDangerSummary } from "../../domain/v2/region/objective-dangers.js";
import { allMembers } from "../../domain/v2/zones.js";
import { cardLabel } from "./names.js";
import { heroDefinition } from "../../content/v2/heroes.js";
import { getCaravan } from "../../content/v2/caravans.js";
import { DIFFICULTIES } from "../../content/v2/difficulties.js";
import { titleStage } from "./TitleStage.js";
import { CampaignMap } from "./CampaignMap.js";
import { cardArtStyle } from "../../infrastructure/illustrations.js";

export function CampaignMenu({ saved, summaryState, problem, onNew, onResume, onBack }) {
  const el = html(`<main class="menu campaign-menu title-screen">
    <section class="menu-copy">
      <p class="eyebrow">Canaan</p>
      <h1>Campagne</h1>
      <div class="menu-actions">
        ${saved ? '<button class="primary-button" data-resume>Reprendre la campagne</button>' : ""}
        <button class="${saved ? "secondary-button" : "primary-button"}" data-new>Nouvelle campagne</button>
      </div>
      ${problem ? `<details class="menu-save-status"><summary>Sauvegarde de campagne indisponible</summary><p class="save-status">${esc(problem)}</p></details>` : ""}
      <button class="quiet-button campaign-menu-back" data-back>← Retour à l’accueil</button>
    </section>
  </main>`);
  if (saved && summaryState?.campaign) {
    const s = summaryState;
    const members = allMembers(s);
    const phase = {
      playing: `Tour ${s.turn}`,
      "awaiting-choice": "Choix en attente",
      camp: "Halte",
      "confrontation-choice": "Prochaine destination à choisir",
      lost: "Chapitre à réessayer",
      "campaign-complete": "Campagne terminée",
    }[s.phase] ?? "En cours";
    const facts = [
      ["Héros", heroDefinition(s).name],
      ["Bannière", getCaravan(s.banner).name],
      ["Difficulté", DIFFICULTIES[s.campaign.difficulty].label],
      ["Vivres", `${s.resources.supplies}/${s.config.suppliesCap}`],
      ["Membres", members.length],
      ["Épuisés", members.filter(c => c.hp === 0).length],
    ];
    el.append(html(`<aside class="campaign-save-panel" aria-labelledby="campaign-save-title">
      <p class="eyebrow">Partie sauvegardée</p>
      <h2 id="campaign-save-title">${esc(CAMPAIGN_REGIONS[s.region.id].name)}</h2>
      <p class="campaign-save-phase">${esc(phase)}</p>
      <dl>${facts.map(([label, value]) => `<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`).join("")}</dl>
      <p class="campaign-save-progress">${s.campaign.completed.length}/${campaignPlayableCount()} chapitres franchis · ${s.campaign.confrontations.length}/5 confrontations</p>
    </aside>`));
  }
  el.prepend(titleStage());
  el.querySelector("[data-new]").onclick = onNew;
  el.querySelector("[data-resume]")?.addEventListener("click", onResume);
  el.querySelector("[data-back]").onclick = onBack;
  return el;
}

export function CampaignStop(state, { busy, onActivity, onLeave, onMenu, onRetry, onExport, onInspect, onDecision }) {
  const camp = state.phase === "camp" || state.decision?.resumePhase === "camp";
  const lost = state.phase === "lost";
  const region = CAMPAIGN_REGIONS[state.region.id];
  const fixedIndex = CAMPAIGN_CHAPTERS.indexOf(state.region.id);
  const nextId = fixedIndex >= 0 ? CAMPAIGN_CHAPTERS[fixedIndex + 1] : state.campaign.confrontations.length === 5 ? CAMPAIGN_RETURN_PATH[CAMPAIGN_RETURN_PATH.indexOf(state.region.id) + 1] : null; const next = CAMPAIGN_REGIONS[nextId];
  const el = html(`<main class="campaign-screen campaign-stop${camp ? " campaign-halt" : ""}">
    <p class="eyebrow">${camp ? "Campagne" : lost ? "Campagne · chapitre perdu" : "Campagne · victoire"}</p>
    <h1>${esc(camp ? "Halte" : lost ? state.defeatReason === "hero-dead" ? `${heroDefinition(state)?.name ?? "Le héros"} est tombé` : "La caravane ne peut plus continuer" : "Canaan est libre")}</h1>
    ${camp ? `<p class="halt-next">Prochaine étape · ${esc(next?.name ?? "Choix d’une confrontation")}</p>` : ""}
    ${lost
      ? "<p>Vous pouvez reprendre le chapitre avec le même héros, sa caravane et sa graine de départ. Les gains et pertes de cet essai seront annulés.</p>"
      : `<aside class="journey-story campaign-chapter-ending story-unfurl" aria-label="Fin du chapitre"><p>${esc(region.ending)}</p></aside>`}
    ${camp ? `<section class="halt-activity-panel"><h2>Une activité au choix</h2><p>Les membres épuisés reviennent à 1 PV.</p><div class="campaign-activities"><button data-activity="forage">Fourrager<small>+3 vivres</small><span>Réserve limitée à ${state.config.suppliesCap}</span></button><button data-activity="heal">Soigner<small>4 soins à répartir</small><span>Maximum 2 par membre</span></button><button data-activity="train">Entraîner<small>+1 XP par membre</small><span>Pour les non-épuisés à l’arrivée</span></button></div><p role="status">${state.campaign.halt.activity ? "Activité choisie · " + ({ forage: "Fourrager", heal: "Soigner", train: "Entraîner" }[state.campaign.halt.activity]) : "Choisissez une activité pour repartir."}</p></section>` : ""}
    <p class="campaign-summary">${state.resources.supplies}/${state.config.suppliesCap} vivres · ${state.campaign.totalTurns + (lost ? state.turn : 0)} tours · ${state.campaign.completed.length}/${campaignPlayableCount()} chapitres franchis · ${state.campaign.confrontations.length}/5 confrontations</p>
    <div class="dialog-actions">${camp ? '<button class="primary-button" data-leave>Continuer →</button>' : lost ? '<button class="primary-button" data-retry>Réessayer ce chapitre</button>' : ''}<button class="secondary-button" data-export>Exporter la campagne</button><button class="secondary-button" data-menu>Menu</button></div>
    ${!camp && !lost ? '<section class="campaign-future"><h2>Après la libération</h2></section>' : ""}
    <details class="campaign-register"><summary>Caravane · ${allMembers(state).length} membres</summary><div class="campaign-roster" aria-label="Caravane persistante"></div></details>
  </main>`);
  for (const c of allMembers(state)) {
    const button = html(`<button class="secondary-button">${esc(cardLabel(c))}<small>${c.hp}/${c.maxHp} PV · ${esc(c.rarity)} · ${c.xp}/${c.rarity === "bronze" ? 10 : c.rarity === "argent" ? 40 : "—"} XP · ${c.equipments.length}/2 équipements</small></button>`);
    button.onclick = () => onInspect(c);
    el.querySelector(".campaign-roster").append(button);
  }
  if (!camp && !lost) {
    const f = state.campaign.facts;
    const traces = [
      f["bassin-confie"] ? "Au refuge de Tazir, les gardiens de la source ont conservé le bassin." : null,
      f["familles-abritees"] ? "Les familles accompagnées depuis la ferme rejoignent les habitants sur la place." : null,
      f["stocks-proteges"] ? "Les gardiens des granges partagent les réserves protégées pour les premiers jours." : null,
      f["pompes-reparees"] ? "Les mécanismes réparés alimentent les premiers canaux des quartiers." : null,
      f["appel-au-serment"] ? "Des gardiens ont entendu le sceau et les témoins ; les rues ont été ouvertes avec les habitants." : null,
    ].filter(Boolean);
    if (!traces.length) el.querySelector(".campaign-future").remove();
    for (const text of traces) el.querySelector(".campaign-future").append(html(`<p>${esc(text)}</p>`));
  }
  const facts = campaignFactLines(state.campaign.facts);
  if (facts.length) (el.querySelector(".campaign-future") ?? el.querySelector(".campaign-register")).before(html(camp
    ? `<details class="halt-facts"><summary>Accomplissements · ${facts.length}</summary><ul>${facts.map(text => `<li>${esc(text)}</li>`).join("")}</ul></details>`
    : `<section><h2>Accomplissements</h2><ul>${facts.map(text => `<li>${esc(text)}</li>`).join("")}</ul></section>`));
  if (state.decision) {
    const back = html('<button class="primary-button" data-decision-return>Revenir au choix en attente</button>');
    back.onclick = onDecision;
    el.querySelector(".dialog-actions").prepend(back);
  }
  for (const b of el.querySelectorAll("[data-activity]")) {
    b.disabled = busy || !!state.campaign.halt.activity;
    b.setAttribute("aria-pressed", String(b.dataset.activity === state.campaign.halt.activity));
    b.onclick = () => onActivity(b.dataset.activity);
  }
  const leave = el.querySelector("[data-leave]");
  if (leave) { leave.disabled = busy || !state.campaign.halt.activity || !!state.decision; leave.onclick = onLeave; }
  el.querySelector("[data-retry]")?.addEventListener("click", onRetry);
  el.querySelector("[data-menu]").onclick = onMenu;
  el.querySelector("[data-export]").onclick = onExport;
  if (camp) {
    const overview = html('<div class="halt-overview"></div>');
    overview.append(el.querySelector(".journey-story"), el.querySelector(".campaign-summary"));
    const work = html('<div class="halt-work"></div>');
    work.append(el.querySelector(".halt-activity-panel"), el.querySelector(".dialog-actions"));
    el.querySelector(".halt-next").after(overview, work);
    work.after(haltCaravan(state, onInspect));
    el.querySelector(".campaign-register")?.remove();
  }
  return el;
}

/** The caravan at the halt, in plain sight: PV and experience, and what the chosen activity gave. */
function haltCaravan(state, onInspect) {
  const trained = state.campaign.halt.activity === "train" ? new Set(state.campaign.halt.eligible) : new Set();
  const members = allMembers(state).filter((c) => c.type === "minion");
  const el = html(`<section class="halt-caravan" aria-label="La caravane"><h2>La caravane · ${members.length} membres</h2><div class="halt-members"></div></section>`);
  for (const c of members) {
    const next = c.rarity === "bronze" ? 10 : c.rarity === "argent" ? 40 : null;
    const gained = trained.has(c.id) && c.hp > 0 && next !== null;
    const width = (xp) => (next ? Math.min(100, Math.round((xp / next) * 100)) : 100);
    const tile = html(`<button type="button" class="halt-member${c.hp === 0 ? " is-exhausted" : ""}${gained ? " is-trained" : ""}" style="--xp-from:${width(Math.max(0, c.xp - 1))}%;--xp:${width(c.xp)}%">
      <span class="halt-portrait" style="${cardArtStyle(c)}"></span>
      <b>${esc(cardLabel(c))}</b>
      <span class="halt-hp">${c.hp}/${c.maxHp} PV</span>
      <span class="halt-xp" title="${next ? `${c.xp}/${next} XP avant la promotion` : "Rang or atteint"}"><span></span></span>
      <small>${next ? `${c.xp}/${next} XP` : "Or"}</small>
      ${gained ? '<em class="halt-gain">+1 XP</em>' : ""}
    </button>`);
    tile.onclick = () => onInspect(c);
    el.querySelector(".halt-members").append(tile);
  }
  return el;
}

export function ConfrontationChoice(state, { onChoose, onMenu, onExport }) {
  const completed = state.campaign.confrontations;
  const el = html(`<main class="campaign-screen campaign-stop confrontation-choice"><p class="eyebrow">Depuis le refuge de Tazir · ${completed.length}/5 confrontations accomplies</p><h1>Choisissez votre prochaine route</h1><p>Les guides connaissent cinq destinations. Chacune est accessible sans la récompense d’une autre et ne pourra être accomplie qu’une fois. Choisissez-la sur la carte.</p><div class="campaign-destinations"></div><div class="dialog-actions"><button class="secondary-button" data-export>Exporter la campagne</button><button class="secondary-button" data-menu>Menu</button></div></main>`);
  const clean = { ...state, region: { ...state.region, preparations: [] } };
  for (const c of CAMPAIGN_CONFRONTATIONS) {
    const r = CAMPAIGN_REGIONS[c.id], done = completed.includes(c.id);
    const condition = { ...r.main.condition, amount: r.main.condition.amount + CAMPAIGN_DIFFICULTIES[state.campaign.difficulty].threshold };
    const card = html(`<article data-confrontation="${c.id}"${done ? ' class="is-done"' : ""}><h2><button type="button" class="confrontation-toggle" aria-expanded="false">${esc(c.name)}${done ? '<small>✓ Accomplie</small>' : ""}</button></h2><dl class="confrontation-summary"><dt>Seuil</dt><dd>${esc(conditionText(condition))}</dd><dt>Danger</dt><dd>${esc(mainDangerSummary(clean, r.main))}</dd><dt>Acquis</dt><dd>${esc(r.main.rewardLabel)}</dd></dl><details><summary>Lieu et opposition</summary><p>${esc(c.purpose)}</p><p>${esc(campaignAntagonistTitle(state, r))} · ${esc(r.antagonist.threatLabel)}</p></details>${done ? '<strong>Accomplie</strong>' : `<button class="primary-button" aria-label="Prendre la route vers ${esc(c.name)}" data-choose-confrontation="${c.id}">Prendre cette route</button>`}</article>`);
    card.querySelector('[data-choose-confrontation]')?.addEventListener('click', () => onChoose(c.id));
    el.querySelector('.campaign-destinations').append(card);
  }
  // The map and the destinations side by side: one destination open at a time (an accordion),
  // chosen on the map or by its name; the road's button is then in reach. Nothing to scroll on a PC.
  const cards = el.querySelector('.campaign-destinations');
  const show = (id, focus = true) => {
    for (const a of cards.querySelectorAll('article')) {
      const on = a.dataset.confrontation === id;
      a.classList.toggle('is-selected', on);
      a.querySelector('.confrontation-toggle').setAttribute('aria-expanded', String(on));
    }
    const card = cards.querySelector(`[data-confrontation="${id}"]`);
    map.querySelectorAll('.campaign-site.is-picked').forEach((n) => n.classList.remove('is-picked'));
    map.querySelector(`[data-site="${id}"]`)?.classList.add('is-picked');
    if (!focus) return;
    card?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    (card?.querySelector('[data-choose-confrontation]') ?? card?.querySelector('.confrontation-toggle'))?.focus({ preventScroll: true });
  };
  const map = CampaignMap(state, { onPick: (id) => show(id) });
  const layout = html('<div class="confrontation-layout"></div>');
  cards.before(layout);
  layout.append(map, cards);
  for (const card of cards.querySelectorAll('article'))
    card.querySelector('.confrontation-toggle').onclick = () => show(card.dataset.confrontation);
  const first = CAMPAIGN_CONFRONTATIONS.find((c) => !completed.includes(c.id)) ?? CAMPAIGN_CONFRONTATIONS[0];
  show(first.id, false);
  for (const card of cards.querySelectorAll('article')) {
    const site = map.querySelector(`[data-site="${card.dataset.confrontation}"]`);
    card.addEventListener('pointerenter', () => site?.classList.add('is-hovered'));
    card.addEventListener('pointerleave', () => site?.classList.remove('is-hovered'));
  }
  el.querySelector('[data-export]').onclick = onExport;
  el.querySelector('[data-menu]').onclick = onMenu;
  return el;
}
