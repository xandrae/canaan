import { CardDetails, ObjectiveDetails } from "./DetailSheets.js";
import { CampaignSession } from "../../application/v2/CampaignSession.js";
import { CampaignSaveStore } from "../../infrastructure/CampaignSaveStore.js";
import { CampaignMenu, CampaignStop, ConfrontationChoice } from "./CampaignScreens.js";
import { titleStage, launcherHost } from "./TitleStage.js";
import { profileNumber, saveKey } from "./saveSlots.js";
import { CAMPAIGN_DIFFICULTIES, CAMPAIGN_REGIONS, campaignPlayableCount, campaignRouteLabel, campaignFactLines } from "../../content/v2/campaign.js";
import { CAMPAIGN_OBSTACLES } from "../../content/v2/campaign-briefings.js";
import { HEROES, heroDefinition } from "../../content/v2/heroes.js";
import { HeroChoices } from "./HeroChoices.js";
import { heroCard, heroGroup } from "../../domain/v2/heroes.js";
import { PrologueScreen } from "./JourneyStory.js";
import { cardLabel, cardName, regionName, namedText, namedDecision } from "./names.js";
import { EndScreen } from "./EndScreen.js";
import { DIFFICULTIES } from "../../content/v2/difficulties.js";
import { resolveRunSeed } from "../../application/v2/runSeed.js";
import { JOURNEY_STAGES } from "../../content/v2/journey.js";
import { getCaravan } from "../../content/v2/caravans.js";
import { CaravanSelection } from "./CaravanSelection.js";
import { JourneySession as RegionSession } from "../../application/v2/JourneySession.js";
import { newlyReadyObjectives } from "../../application/v2/readiness.js";
import { RouteScreen, CampScreen } from "./JourneyScreens.js";
import { RegionSaveStore } from "../../infrastructure/RegionSaveStore.js";
import { ResolutionDirector } from "../../application/ResolutionDirector.js";
import { AudioManager } from "../../infrastructure/audio/AudioManager.js";
import { html, escapeHtml as esc, closeButton } from "../dom.js";
import { tokenMarkup } from "./TokenFace.js";
import { icon } from "../icons.js";
import { Dialog } from "../components/Dialog.js";
import { SettingsSheet, focusOpenTab } from "./SettingsSheet.js";
import { InputController } from "../input/InputController.js";
import { controls } from "../input/controls.js";
import { targetingHint, browsingHint, rulesControlsText } from "../input/labels.js";
import { Tutorial } from "../tutorial/Tutorial.js";
import { RegionBoard } from "./RegionBoard.js";
import { RegionHand } from "./RegionHand.js";
import { CardChoices, hasCardChoices } from "./CardChoices.js";
import { HealChoices, healOffer } from "./HealChoices.js";
import { OmenChoices, omenOffer } from "./OmenChoices.js";
import {
  canTargetObjective,
  canPlayGlobalPower,
  isGlobalPower,
} from "./dragTargets.js";
import { RegionResources } from "./RegionResources.js";
import { journalMarkup } from "./JournalEntries.js";
import { RegionEffects } from "./RegionEffects.js";
import { AssignmentMotion, canOverlapAssignment } from "./AssignmentMotion.js";
import { gaugeValue, fillGauge } from "./BoardMotion.js";
import { regionScene } from "./regionScenes.js";
import { routeProgress, heroChip, CampaignRoute, GameMenu } from "./HeaderTools.js";
import { shuffledForDisplay } from "./displayOrder.js";
import { installWheelScroll } from "../wheelScroll.js";
import { presentationPlan, holdCampaignBoard } from "./PresentationPlan.js";
import { TargetPreview } from "./TargetPreview.js";
import { minimumPowerCost } from "../../domain/v2/modifiers.js";
import { TacticalChoices } from "./TacticalChoices.js";
import { illustrationUrl, objectiveIllustrationKey, cardIllustrationKey } from "../../infrastructure/illustrations.js";
import { pressureLines, nextPressure } from "./pressure.js";
import { symbolsLegend } from "./symbols.js";
import {
  eventText,
} from "./presenters.js";
/** What a written choice gives or costs, in the same chips as the cards: read before the sentence. */
function choiceChips(option) {
  const chips = [];
  const add = (name, value = "", cls = "") => chips.push('<span class="domain-value ' + cls + '">' + icon(name) + (value ? "<b>" + esc(value) + "</b>" : "") + "</span>");
  for (const e of option.effects ?? []) {
    if (e.type === "heal-offer") add("hp", "+" + e.remaining, "is-care");
    else if (e.type === "heal") add("hp", "+" + (e.amount ?? 1), "is-care");
    else if (e.type === "gain-supplies") add("vivres", "+" + e.amount);
    else if (e.type === "campaign-pay-supplies") add("vivres", "−" + e.amount, "is-cost");
    else if (e.type === "equip-offer" || e.type === "equip") add("equipment", e.amount ? "+" + e.amount : "", e.domain ?? "");
    else if (e.type === "campaign-xp") add("star", "+1");
    else if (["damage", "campaign-digue-damage", "board-hit"].includes(e.type)) add("wound", e.amount ? String(e.amount) : "", "is-cost");
    else if (e.type === "shield") add("shield", "", "is-care");
    else if (e.type === "draw") add("cards", "+" + e.count);
    else if (e.type === "campaign-recruit") add("recruit");
  }
  if (!chips.length) add(option.id === "skip" ? "danger-off" : "route");
  return '<span class="card-domains choice-chips" aria-hidden="true">' + [...new Set(chips)].join("") + "</span>";
}
export class V2App {
  constructor(root) {
    this.root = root;
    // The home screen (launcher) passes the profile, the mode and what to do with it.
    const params = new URLSearchParams(location.search);
    this.profile = profileNumber(params.get("profile"));
    const launch = { mode: params.get("mode"), action: params.get("action"), replace: params.get("replace") === "1" };
    this.mode = "journey";
    this.heroId = "maira";
    this.session = new RegionSession({ seed: 42 });
    this.saveStore = new RegionSaveStore(undefined, saveKey(this.profile, "journey"));
    const stored = this.saveStore.read();
    this.savedRun = null;
    this.saveProblem = stored.error;
    if (stored.save) {
      try {
        const probe = new RegionSession();
        const state = probe.restore(stored.save);
        if (
          ["playing", "awaiting-choice", "camp", "route-choice"].includes(
            state.phase,
          )
        ) {
          this.savedRun = stored.save;
          this.savedSummary = `${getCaravan(state.banner).name} · ${DIFFICULTIES[stored.save.options.difficulty ?? "normal"].label} · Région ${state.region.index}/${JOURNEY_STAGES} · ${state.phase === "camp" ? "Camp" : state.phase === "route-choice" ? "Trajet" : "Tour " + state.turn}`;
        }
      } catch (error) {
        this.saveProblem = error.message + " Le fichier local est conservé.";
      }
    }
    this.audio = new AudioManager();
    this.dialog = new Dialog();
    this.selected = null;
    this.dragged = null;
    this.busy = false;
    this.screen = "menu";
    this.banner = "builders";
    // The middle difficulty ("Normal", id "hard") is offered first.
    this.difficulty = "hard";
    this.seedInput = "";
    this.generation = 0;
    this.announcer = html(
      '<div class="sr-only" role="status" aria-live="polite"></div>',
    );
    document.body.append(this.announcer);
    this.visual = new RegionEffects(root, (text) => {
      this.announcer.textContent = text;
    });
    this.director = new ResolutionDirector({
      render: (s, e) => {
        const becameReady =
          e &&
          !this.director.skipping &&
          newlyReadyObjectives(this.display, s, this.session.engine.evaluate)
            .length > 0;
        this.display = s;
        this.render(s);
        if (becameReady) this.audio.play("ready");
        if (e && !this.director.skipping)
          this.audio.playEvents([
            {
              ...e,
              type:
                {
                  assigned: "assign",
                  "power-played": "power",
                  heal: "recover",
                  shielded: "recover",
                  protected: "recover",
                  intercepted: "recover",
                  burned: "damage",
                  supplies: "reward",
                  preparation: "unlock",
                  "objective-completed": "secondary",
                  "region-completed": s.phase === "campaign-complete" ? "ending-win" : "main",
                  "region-started": e.regionId ? "departure" : e.type,
                  "voyage-completed": "ending-win",
                  defeat: "ending-loss",
                  "turn-started": "turn",
                  equipped: "boost",
                  "support-gained": "reward",
                }[e.type] ?? (e.type === "visual-batch" ? e.operation === "campaign-xp" ? "reward" : e.operation : e.type),
            },
          ]);
      },
      present: (ctx) => this.visual.present(ctx),
    });
    try {
      this.director.setSpeed(
        Number(localStorage.getItem("canaan.animation-speed")),
      );
    } catch {}
    this.onVisibility = () => {
      this.audio.setHidden(document.hidden);
      if (document.hidden) {
        this.audio.stopEffects();
        this.director.finish();
        this.assignmentMotion?.finish();
        this.targetPreview?.clear();
      }
    };
    this.onKey = (e) => {
      if (
        this.screen !== "game" ||
        this.session.getState().phase !== "playing" ||
        this.busy ||
        this.dialog.element.open ||
        e.target.closest("input,select,textarea")
      )
        return;
      if (e.key === "Escape") {
        // Escape first drops the chosen member; with nothing chosen it opens Paramètres,
        // where the game can be saved and left. The gamepad's Back keeps only the first role.
        if (!this.selected && !e.canaanSynthetic && !e.defaultPrevented) {
          e.preventDefault();
          this.gameMenu();
          return;
        }
        this.selected = null;
        this.render(this.display);
      }
      if (/^[1-9]$/.test(e.key) && this.selected) {
        const target = this.root.querySelectorAll(".board .objective-target")[Number(e.key) - 1];
        if (target && !target.disabled) {
          e.preventDefault();
          target.click();
        }
      }
    };
    document.addEventListener("visibilitychange", this.onVisibility);
    document.addEventListener("keydown", this.onKey);
    this.removeWheelScroll = installWheelScroll(document);
    // Keyboard and gamepad play: presses the same buttons as the pointer (see src/ui/input/).
    this.input = new InputController(root, {
      details: (el) => this.inputDetails(el),
      onModeChange: () => this.refreshControlHints(),
    });
    // First-turn guide; it only reads the app and the page.
    this.tutorial = new Tutorial(this);
    this.audio.setMenu(true);
    if (launch.mode === "journey" || launch.mode === "campaign") {
      this.setMode(launch.mode);
      if (launch.action === "resume" && this.savedRun) this.resume();
      else {
        // Replacing the save was already confirmed on the home screen.
        this.replaceConfirmed = launch.replace;
        this.chooseCaravan();
      }
    } else this.renderMenu();
  }
  /** Details action of the keyboard or gamepad: the focused objective, else the focused card. */
  inputDetails(el) {
    if (this.screen !== "game") return false;
    const state = this.session.getState();
    const objectiveEl = el.closest(".objective");
    const objective = objectiveEl && state.objectives.find((o) => "objective-" + o.id === objectiveEl.id);
    if (objective) { this.inspectObjective(state, objective); return true; }
    const id = el.closest("[data-card-id]")?.dataset.cardId;
    const card = id && [...state.zones.hand, ...state.objectives.flatMap((o) => o.attached)].find((c) => String(c.id) === id);
    if (card) { this.inspect(card); return true; }
    return false;
  }
  /** Board footer: digit shortcuts for the pointer, the configured controls otherwise. */
  controlHint() {
    const targets = Math.min(9, this.root.querySelectorAll(".board .objective-target").length);
    const context = controls.context();
    if (context.mode === "mouse") return this.selected ? `Touches ${targets > 1 ? `1–${targets}` : "1"} pour cibler · Échap pour annuler` : "Échap : menu (règles, options, quitter)";
    return this.selected ? targetingHint(controls.bindings, context, targets) : browsingHint(controls.bindings, context) + (context.mode === "keyboard" ? " · Échap menu" : "");
  }
  refreshControlHints() {
    const footer = this.root.querySelector("[data-target-keys]");
    if (footer) footer.textContent = this.controlHint();
    if (this.screen === "game" && this.display) this.updateTargetingStatus(this.display);
  }
  cancel() {
    this.reviewingDecision = false;
    this.generation++;
    this.director.cancel();
    this.assignmentMotion?.finish();
    this.targetPreview?.cancel();
    this.audio.stopEffects();
    this.busy = false;
    this.dialog.close();
  }
  start(replace = false) {
    if (!replace && !this.replaceConfirmed && (this.savedRun || this.saveProblem)) {
      const el = html(
        '<section><h2>Commencer une nouvelle expédition ?</h2><p>La nouvelle partie remplacera l’emplacement actif. Une sauvegarde issue d’une ancienne version des règles sera conservée séparément, sans conversion.</p><div class="dialog-actions"><button class="primary-button" data-replace>Commencer et remplacer</button><button class="secondary-button" data-cancel>Annuler</button></div></section>',
      );
      el.querySelector("[data-replace]").onclick = () => this.start(true);
      el.querySelector("[data-cancel]").onclick = () => this.dialog.close();
      this.dialog.open("replace-save", el);
      return;
    }
    this.cancel();
    this.audio.unlock();
    this.audio.setMenu(false);
    this.screen = "game";
    this.selected = null;
    const options = {
      seed: resolveRunSeed(this.seedInput),
      banner: this.banner,
      difficulty: this.difficulty,
    };
    let state;
    if (this.mode === "campaign") {
      options.heroId = this.heroId;
      this.session = new CampaignSession(options);
      state = this.session.getState();
    } else state = this.session.restart(options);
    this.saveCurrent();
    this.display = state;
    this.storyEntry = null;
    if (this.mode === "campaign") {
      this.render(state);
      this.showCampaignBriefing(state);
      return;
    }
    this.screen = "prologue";
    this.renderPrologue(state);
  }
  saveCurrent() {
    const save = this.session.exportSave();
    const state = this.session.getState();
    if (!this.saveStore.write(save)) {
      if (!this.saveWarningShown)
        this.notice(
          "Sauvegarde locale impossible. Gardez cet onglet ouvert pour poursuivre la partie.",
        );
      this.saveWarningShown = true;
      return;
    }
    this.saveWarningShown = false;
    this.saveProblem = null;
    if (state.campaign) {
      this.savedRun = save;
      this.savedCampaignState = state;
      this.savedSummary = `${state.region.name} · ${state.phase}`;
      return;
    }
    this.savedRun = [
      "playing",
      "awaiting-choice",
      "camp",
      "route-choice",
    ].includes(state.phase)
      ? save
      : null;
    this.savedSummary = `${getCaravan(state.banner).name} · ${DIFFICULTIES[this.session.options.difficulty].label} · Région ${state.region.index}/${JOURNEY_STAGES} · ${state.phase === "camp" ? "Camp" : state.phase === "route-choice" ? "Trajet" : "Tour " + state.turn}`;
  }
  resume() {
    if (!this.savedRun) return;
    let state;
    try {
      state = this.session.restore(this.savedRun);
    } catch (error) {
      this.notice(error.message);
      return;
    }
    this.cancel();
    this.audio.unlock();
    this.audio.setMenu(false);
    this.screen = "game";
    this.banner = state.banner;
    this.difficulty = this.session.options.difficulty;
    this.selected = null;
    this.display = state;
    this.render(state);
    this.showDecision(state);
  }
  async present(state, events) {
    const token = ++this.generation;
    const hadBoard = Boolean(this.root.querySelector(".board"));
    this.busy = true;
    this.render(this.display);
    try {
      await this.director.play(this.display, state, presentationPlan(events));
    } catch (error) {
      console.error(error);
      this.notice("La présentation a été interrompue.");
    } finally {
      if (token === this.generation) {
        this.busy = false;
        this.display = state;
        this.render(state);
        this.showDecision(state);
        if (events.some(event => event.type === "region-started" || event.type === "campaign-retried")) {
          this.showCampaignBriefing(state);
        }
        if (hadBoard && !this.root.querySelector(".board") && !this.director.skipping && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
          this.root.firstElementChild?.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 180 / this.director.speed, easing: "ease-out" });
        }
      }
    }
  }
  send(command) {
    if (this.busy) return;
    this.assignmentMotion ??= new AssignmentMotion(this.root, () => this.director.speed);
    const source = command.type === "ASSIGN" ? this.assignmentMotion.source(command.cardId) : null;
    this.audio.unlock();
    const result = this.session.send(command);
    if (result.error) {
      this.audio.play("invalid");
      this.notice(result.error);
      return;
    }
    this.selected = null;
    this.dialog.close();
    // The domain has already committed; persist before any visual playback.
    this.saveCurrent();
    if (canOverlapAssignment(command, result)) {
      const ready = newlyReadyObjectives(this.display, result.state, this.session.engine.evaluate).length > 0;
      const placeOf = () => this.root?.querySelector?.(`[id="objective-${command.objectiveId}"]`);
      const gauge = gaugeValue(placeOf());
      this.display = result.state;
      this.render(result.state);
      // The place's gauge climbs to its new value while the member flies in.
      fillGauge(placeOf(), gauge, { getSpeed: () => this.director.speed || 1, isSkipping: () => false });
      this.assignmentMotion.start(command.cardId, source);
      this.audio.play("assign");
      if (ready) this.audio.play("ready");
      const member = result.state.objectives.flatMap(o => o.attached).find(c => c.id === command.cardId);
      this.announcer.textContent = `${member ? cardLabel(member) : "Membre"} affecté.`;
      return;
    }
    // Finish cosmetic flights before a power, a consequence, a choice or END_TURN.
    this.assignmentMotion.finish();
    void this.present(result.state, result.events);
  }
  select(id) {
    if (this.busy) return;
    const state = this.session.getState(),
      card = state.zones.hand.find((c) => c.id === id);
    if (!card) return;
    if (state.phase !== "playing") {
      this.inspect(card);
      return;
    }
    this.audio.unlock();
    if (card.type === "power" && state.resources.command < minimumPowerCost(state, card)) {
      this.notice("Commandement insuffisant.");
      return;
    }
    if (isGlobalPower(card)) {
      this.selected = this.selected === id ? null : id;
      this.root.querySelectorAll("[data-card-id]").forEach((el) => {
        const active = el.dataset.cardId === this.selected;
        el.classList.toggle("is-selected", active);
        el.setAttribute("aria-pressed", String(active));
      });
      this.root.querySelectorAll(".objective-target").forEach((el) => {
        el.disabled = true;
      });
      this.audio.play(this.selected ? "select" : "cancel");
      this.updateTargetingStatus(state);
      this.targetPreview?.bind(state, this.session.engine, this.selected, this.busy);
      return;
    }
    this.selected = this.selected === id ? null : id;
    this.audio.play(this.selected ? "select" : "cancel");
    this.render(this.display);
    document.getElementById("v2-card-" + id)?.focus({ preventScroll: true });
  }
  updateTargetingStatus(state) {
    const status = this.root.querySelector(".targeting-status");
    if (!status) return;
    const card = state.zones.hand.find(c => c.id === this.selected);
    status.hidden = !card;
    status.querySelector("span").textContent = card
      ? `${cardName(card)} · ${isGlobalPower(card) ? (controls.mode === "mouse" ? "Double-cliquez ou déposez sur le plateau" : controls.text("{confirm} pour jouer, ou déposez sur le plateau")) : "Choisissez un objectif"}`
      : "";
  }
  playGlobal(id) {
    if (this.busy) return;
    const state = this.session.getState(),
      card = state.zones.hand.find((c) => c.id === id);
    if (!canPlayGlobalPower(state, card)) {
      if (state.phase === "playing")
        this.notice("Ce pouvoir n’est pas disponible.");
      return;
    }
    this.dragged = null;
    this.send({ type: "PLAY_POWER", cardId: id });
  }
  assign(objectiveId, dragged) {
    const id = dragged ?? this.selected,
      card = this.session.getState().zones.hand.find((c) => c.id === id);
    if (!card) return;
    this.dragged = null;
    this.send({
      type: card.type === "power" ? "PLAY_POWER" : "ASSIGN",
      cardId: id,
      objectiveId,
    });
  }
  endTurn() {
    if (this.busy) return;
    this.send({ type: "END_TURN" });
  }
  heroTalent() {
    const s = this.session.getState(), h = heroDefinition(s);
    if (!h || this.busy) return;
    const hero = heroCard(s), group = heroGroup(s);
    const art = illustrationUrl(cardIllustrationKey(hero));
    const used = s.campaign.heroes.activeUsed;
    const el = html(`<section class="hero-sheet"><header class="hero-sheet-heading">${art ? `<img src="${esc(art)}" alt="" width="96" height="96">` : ""}<div><p class="eyebrow">Votre héros</p><h2>${esc(h.name)}</h2><p class="hero-sheet-talent">${esc(h.talent)}</p><p class="hero-sheet-hp${hero.hp <= 1 ? " is-low" : ""}">${hero.hp}/${hero.maxHp} PV<small>S’il tombe à 0 PV, le chapitre est perdu.</small></p></div></header>` +
      `<div class="hero-sheet-talents"><div><h3>Passif <small>toujours actif</small></h3><p>${esc(h.passive)}</p></div><div class="${used ? "is-used" : "is-ready"}"><h3>Actif <small>une fois par région · ${used ? "déjà utilisé ici" : "disponible"}</small></h3><p>${esc(h.active)}</p></div></div>` +
      `<div class="hero-active-targets"></div><div class="dialog-actions"><button class="secondary-button" data-close>Consulter le plateau</button></div></section>`);
    const targets = el.querySelector('.hero-active-targets');
    const validPhase = s.phase === "playing" && !s.campaign.heroes.activeUsed;
    const send = extra => this.send({ type: "HERO_ACTIVE", ...extra });
    if (validPhase && h === HEROES.elem) {
      for (const o of s.objectives.filter(o => o.kind === "secondary" && o.status === "active" && o.attached.length && o.threat && !o.heroWard)) {
        const b = html(`<button class="primary-button" data-hero-target="${esc(o.id)}">Écarter le prochain danger : ${esc(o.title)}${group && o.tags?.includes("ouvrage") ? " · deux fois" : " · une fois"}</button>`);
        b.onclick = () => send({ objectiveId: o.id }); targets.append(b);
      }
    } else if (validPhase && h === HEROES.tirsa) {
      const options = s.zones.discard.filter(c => c.type === "minion" && c.hp > 0 && !s.pendingRecoveries.includes(c.id)).map(c => ({ id: c.id, cardId: c.id, label: c.name, actionLabel: "Préparer le retour après la prochaine main" }));
      if (options.length) targets.append(CardChoices(s, { title: "Préparer un retour", options }, cardId => send({ cardId })));
    } else if (validPhase) {
      const enabled = h === HEROES.eshara ? s.zones.deck.length >= 2 : h === HEROES.maira ? group?.attached.length >= 2 : !!group;
      const b = html(`<button class="primary-button" data-hero-activate ${enabled ? "" : "disabled"}>${h === HEROES.hador ? `Accepter la blessure d’Hador (${hero.hp} PV${hero.hp === 1 && !hero.shield ? " · échec si non protégée" : ""}) et renforcer son groupe` : "Utiliser l’actif"}</button>`);
      b.onclick = () => send({}); targets.append(b);
    }
    if (s.campaign.heroes.intel?.length) el.append(html(`<p>Lieux connus : ${s.campaign.heroes.intel.map(o => esc(`${o.regionName ? o.regionName + " : " : ""}${o.title}`)).join(" · ")}</p>`));
    if (s.campaign.heroes.intelStatus === "journey-end") el.append(html(`<p>Aucun prochain chapitre : la libération de Canaan termine la campagne.</p>`));
    if (!targets.childElementCount && validPhase) targets.textContent = "Aucune cible admissible pour le moment.";
    el.querySelector('[data-close]').onclick = () => this.dialog.close();
    this.dialog.open('hero-talent', el);
  }
  showDecision(s) {
    const decision = namedDecision(s.decision, s.region.id);
    if (s.decision?.options.some((o) => o.approach || o.domain || o.objectivePreview)) {
      this.openDecision(s, TacticalChoices(decision, (optionId) => this.send({ type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId })));
      return;
    }
    if (s.phase !== "awaiting-choice" || !s.decision) return;
    const care = healOffer(s, s.decision);
    if (care) {
      this.openDecision(s, HealChoices(s, care, (ids) => this.chooseInRow([...ids, "skip"], healOffer)));
      return;
    }
    const omens = omenOffer(s, s.decision);
    if (omens) {
      this.openDecision(s, OmenChoices(s, omens, (ids) => this.chooseInRow(ids, omenOffer)));
      return;
    }
    if (hasCardChoices(s, s.decision)) {
      this.openDecision(
        s,
        CardChoices(s, decision, (optionId) =>
          this.send({
            type: "CHOOSE_DECISION",
            decisionId: s.decision.id,
            optionId,
          }),
        ),
      );
      return;
    }
    const d = decision,
      scene = regionScene(s.region.id),
      el = html(
        '<section class="text-choice">' +
          (scene ? '<div class="text-choice-scene" aria-hidden="true" style="background-image:url(&quot;' + esc(scene) + '&quot;)"></div>' : "") +
          '<p class="eyebrow">À vous de choisir</p><h2>' +
          esc(d.title) +
          '</h2><div class="v2-options">' +
          d.options
            .map(
              (o) =>
                '<button class="choice-inline" data-option="' +
                esc(o.id) +
                '">' + choiceChips(o) + "<span>" +
                esc(o.label ?? o.id) +
                "</span></button>",
            )
            .join("") +
          "</div></section>",
      );
    el.querySelectorAll("[data-option]").forEach(
      (b) =>
        (b.onclick = () =>
          this.send({
            type: "CHOOSE_DECISION",
            decisionId: d.id,
            optionId: b.dataset.option,
          })),
    );
    this.openDecision(s, el);
  }
  /**
   * Several answers chosen on one screen (shared care, the order of the omens): the rules still
   * take them one decision at a time, then the board plays them in one go, without redrawing between.
   */
  chooseInRow(ids, sameKind) {
    if (this.busy) return;
    this.audio.unlock();
    const events = [];
    let result = null;
    for (const id of ids) {
      const s = this.session.getState();
      if (s.phase !== "awaiting-choice" || !sameKind(s, s.decision) || !s.decision.options.some((o) => o.id === id)) break;
      const step = this.session.send({ type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId: id });
      if (step.error) {
        this.notice(step.error);
        break;
      }
      result = step;
      events.push(...step.events);
    }
    if (!result) return;
    this.selected = null;
    this.dialog.close();
    this.saveCurrent();
    this.assignmentMotion?.finish();
    void this.present(result.state, events);
  }
  openDecision(s, content) {
    this.reviewingDecision = false;
    const tools = html(
      '<div class="decision-tools"><button class="secondary-button" data-board>Consulter le plateau</button>' +
        (s.decision.canSkip && !s.decision.options.some((o) => o.id === "skip")
          ? '<button class="quiet-button" data-ignore>' + (s.decision.options.some((o) => o.approach) ? "Annuler l’affectation" : "Ignorer") + '</button>'
          : "") +
        "</div>",
    );
    tools.querySelector("[data-board]").onclick = () => {
      this.reviewingDecision = true;
      this.dialog.close();
      this.render(this.session.getState());
    };
    tools
      .querySelector("[data-ignore]")
      ?.addEventListener("click", () =>
        this.send({ type: "SKIP_REWARD", decisionId: s.decision.id }),
      );
    content.append(tools);
    this.dialog.open(s.decision.id, content, { required: true });
  }
  settings() {
    if (this.busy) return;
    this.audio.unlock();
    const options = this.screen === "game" || this.screen === "route-map" ? this.session.options : null;
    const sheet = SettingsSheet({
      audio: this.audio,
      input: this.input,
      speed: this.director.speed,
      onSpeed: (value) => {
        this.director.setSpeed(value);
        try {
          localStorage.setItem("canaan.animation-speed", String(value));
        } catch {}
      },
      onGuide: () => { this.dialog.close(); this.tutorial.replay(); },
      onClose: () => this.dialog.close(),
      info: options ? `${DIFFICULTIES[options.difficulty].label} · Graine ${options.seed}` : "",
    });
    this.dialog.open("settings", sheet);
    focusOpenTab(sheet);
  }
  /** The game is saved after every action; this makes it explicit, then goes back to the home menu. */
  saveAndQuit() {
    this.saveCurrent();
    this.dialog.close();
    this.menu();
  }
  /** Menu, in game: rules, options, the home menu, or save and close the game itself. */
  gameMenu() {
    if (this.busy) return;
    this.audio.unlock();
    const sheet = GameMenu({
      onRules: () => { this.dialog.close(); this.rules(); },
      onOptions: () => { this.dialog.close(); this.settings(); },
      onHome: () => this.saveAndQuit(),
      onQuit: () => this.saveAndExit(),
      onClose: () => this.dialog.close(),
    });
    this.dialog.open("game-menu", sheet);
    sheet.querySelector("[data-menu-rules]")?.focus({ preventScroll: true });
  }
  /** Saves, then closes the game: the window inside the Windows launcher, else the page if it can. */
  saveAndExit() {
    this.saveCurrent();
    this.dialog.close();
    const host = launcherHost();
    if (host?.quit) { this.cancel(); this.audio.setMenu(false); host.quit(); return; }
    window.close();
    // A browser refuses to close a tab it did not open: back to the home menu instead.
    setTimeout(() => { if (!window.closed) { this.menu(); this.notice("Partie enregistrée. Vous pouvez fermer cet onglet."); } }, 200);
  }
  inspect(card) {
    this.dialog.open((card.type === "power" ? "inspect-power-" : "member-") + card.id,
      CardDetails(this.session.getState(), card, () => this.dialog.close()));
  }
  inspectObjective(state, objective) {
    this.dialog.open("objective-info-" + objective.id,
      ObjectiveDetails(state, objective, () => this.dialog.close()));
  }
  /** A pile shown as its tokens (faces, domains, PV); a token opens its sheet. */
  list(zone) {
    const s = this.session.getState();
    // The draw pile is shown shuffled: what it holds, never the order it will be drawn in.
    const cards = zone === "deck" ? shuffledForDisplay(s.zones.deck) : s.zones[zone];
    const title = { deck: "Pioche", discard: "Défausse", exhausted: "Épuisés", burned: "Membres perdus" }[zone];
    const el = html(
      '<section class="zone-sheet card-choice"><h2>' + esc(title) + ' <small>' + cards.length + (cards.length > 1 ? " cartes" : " carte") + "</small></h2>" +
        (zone === "deck" && cards.length > 1 ? '<p class="zone-note">Présentée dans le désordre : l’ordre de pioche reste caché.</p>' : "") +
        (cards.length ? '<div class="zone-token-grid"></div>' : '<p class="zone-empty">Aucune carte pour l’instant.</p>') +
      "</section>",
    );
    const grid = el.querySelector(".zone-token-grid");
    for (const card of cards) {
      const token = html(
        '<button type="button" class="hand-card bronze-token reward-member-card zone-token' + (card.type === "power" ? " power-card" : "") +
          '" data-zone-card="' + esc(card.id) + '" aria-label="' + esc(cardLabel(card) + (card.type === "minion" ? " · " + card.hp + "/" + card.maxHp + " PV" : "")) + ' : voir la fiche">' +
          tokenMarkup(s, card) + "</button>",
      );
      // The sheet comes back to the pile when closed.
      token.onclick = () => this.dialog.open((card.type === "power" ? "zone-power-" : "zone-member-") + card.id,
        CardDetails(this.session.getState(), card, () => this.list(zone)));
      grid.append(token);
    }
    el.prepend(closeButton(() => this.dialog.close()));
    this.dialog.open("zone-" + zone, el);
  }
  showCampaignBriefing(state) {
    if (!state.campaign || state.phase !== "playing") return;
    const region = CAMPAIGN_REGIONS[state.region.id];
    const obstacles = CAMPAIGN_OBSTACLES[state.region.id];
    if (!region || !obstacles) return;
    const art = illustrationUrl(objectiveIllustrationKey(region.id, region.main));
    const el = html(`<section class="detail-sheet campaign-briefing">
      <header class="detail-sheet-heading"><h2>${esc(region.name)}</h2></header>
      <div class="detail-sheet-body" tabindex="0" aria-label="Présentation du chapitre">
        ${art ? `<img class="detail-illustration" src="${esc(art)}" alt="" width="480" height="160">` : ""}
        <p>${esc(region.opening)}</p><p>${esc(obstacles)}</p>
      </div>
      <footer><button class="primary-button">Continuer vers le plateau</button></footer>
    </section>`);
    el.querySelector("button").onclick = () => this.dialog.close();
    this.dialog.open("campaign-briefing", el);
  }
  textDialog(id, title, lines, artKey, extra = "") {
    const regionId = this.session.getState().region.id;
    title = namedText(title, regionId);
    lines = lines.map(t => namedText(t, regionId));
    const el = html(
      "<section><h2>" +
        esc(title) +
        '</h2><div class="v2-detail-body" tabindex="0" role="region" aria-label="' + esc(title) + '"><ul class="v2-detail-list">' +
        lines.map((t) => "<li>" + esc(t) + "</li>").join("") + "</ul>" + extra +
        "</div></section>",
    );
    const art = illustrationUrl(artKey);
    if (art) el.querySelector('h2').after(html(`<img class="detail-illustration" src="${art}" alt="" width="360" height="160">`));
    el.prepend(closeButton(() => this.dialog.close()));
    this.dialog.open(id, el);
  }
  rules() {
    if (this.mode === "campaign") {
      this.textDialog("campaign-rules", "Campagne · règles de cette tranche", [
        "Votre héros est un membre du paquet, choisi au départ en plus de la bannière. S’il tombe à 0 PV (après protections), le chapitre est perdu aussitôt, sans soin ni gain. Vous pouvez alors recommencer ce chapitre depuis son début, avec le même héros, la même bannière et la même graine ; les chapitres déjà gagnés restent acquis.",
        "Le héros a un passif, toujours actif, et un actif, utilisable une fois par région : cliquez sur son portrait en haut de l’écran.",
        "La main : vous piochez cinq cartes à chaque tour. Il n’y a pas de cartes à garder d’un tour à l’autre : à la fin du tour, celles qui n’ont pas été jouées vont à la défausse, puis vous repiochez cinq cartes. Elles ne sont pas perdues : quand la pioche est vide, la défausse est mélangée et devient la nouvelle pioche.",
        "Affectations irréversibles. Quatre secondaires au maximum et un antagoniste distinct, facultatif. Les réussites se résolvent de gauche à droite avant la vérification du principal. La victoire annule les dangers restants.",
        "L’antagoniste actif blesse le plus robuste du principal à chaque tour sans départ. Sa neutralisation annule ses prochains effets ; il ne suit pas la caravane hors de la région. Les autres dangers ne touchent que des groupes engagés.",
        "Sans vivres : 1, puis 2, puis 4 victimes vivantes tirées au sort, une blessure chacune puis défausse. À 0 PV, épuisement et XP remise à zéro. Les équipements et la rareté sont conservés. Le compteur de famine repart au changement de chapitre.",
        "Chaque participant survivant gagne 1 XP par objectif réussi, y compris principal et antagoniste. Bronze : 10 XP pour argent ; argent : 40 nouveaux XP pour or. Promotion immédiate au choix. Les effets personnels expérimentaux donnent un soin personnel, une protection ou un vivre après une réussite, doublés au niveau or si déjà acquis en argent.",
        "Deux équipements par membre, tous deux comptés dans les domaines et l’influence. Un troisième remplace un seul objet ou se refuse.",
        "Halte : une activité, fourrager +3 vivres, soigner 4 PV (maximum 2 par membre), ou entraîner +1 XP aux non-épuisés à l’arrivée. Les épuisés reviennent à 1 PV sans participer à cet entraînement.",
        "Version de développement : Canaan assiégée, Sarel, Tazir puis cinq confrontations dans l’ordre de votre choix, une seule fois chacune. Les acquis centraux sont annoncés avant le départ ; aucun ne verrouille une autre route. Bassin et sceau sont conservés pour le récit du retour, sans bénédiction numérique de domaine. Méren, Rémat et les terres de Canaan préparent la libération finale. Les aides acquises sont annoncées dans le journal et la fiche du principal. Les quatre derniers principaux demandent aussi les domaines indiqués. Dans les terres de Canaan et la ville, les hausses suivent un calendrier annoncé et un plafond.",
      ], undefined, symbolsLegend({ campaign: true }));
      return;
    }
    this.textDialog("rules", "Traverser les salines", [
      "Certains lieux proposent deux approches : au premier membre déposé, choisir une méthode et son éventuel coût. Annuler l’affectation laisse le membre en main ; après validation, méthode et affectation sont irréversibles.",
      "Les dangers propres à chaque région sont annoncés sur le principal : coût immédiat à l’affectation, vagues sur les groupes engagés ou seuil croissant. Les secondaires ne menacent que leur propre groupe.",
      "Diversion et les menaces écartées d’avance ne valent que pour les menaces locales des secondaires, jamais un coût d’entrée, une vague du principal ou la famine. Les coûts de blessure d’un raccourci sont payés à sa réussite, avant ses gains.",
      "Marche forcée donne +3 au total d’un domaine sur un objectif pour ce tour contre 1 vivre ; Présages ordonne la pioche ; Travail de nuit avance une tenue au prix d’une blessure ; Préparatifs minutieux réduit un seuil d’un lieu vide sans approche.",
      "Le principal demande uniquement son seuil d’influence courant. Les préparatifs sont facultatifs : chacun écarte un danger indiqué (une entrée devient libre, un groupe est mis à l’abri). Un danger écarté l’est pour les effets suivants, sans annuler un coût déjà payé ni les hausses acquises.",
      "Sélectionnez un membre puis son objectif. Les affectations sont irréversibles. Les pouvoirs coûtent du commandement, renouvelé à chaque tour.",
      "La main : vous piochez cinq cartes à chaque tour. Il n’y a pas de cartes à garder d’un tour à l’autre : à la fin du tour, celles qui n’ont pas été jouées vont à la défausse, puis vous repiochez cinq cartes. Elles ne sont pas perdues : quand la pioche est vide, la défausse est mélangée et devient la nouvelle pioche.",
      ...rulesControlsText(controls.bindings, controls.context()),
      "Les refuges et convois proposent une recrue parmi deux ou trois cartes selon la région. Vous pouvez refuser ou consulter le plateau. Recrues et pouvoirs gagnés rejoignent la défausse, pas immédiatement la main.",
      "Chaque région propose un exceptionnel facultatif et unique parmi les quatre secondaires. Ses récompenses peuvent exiger des porteurs distincts ou soigner seulement ses participants survivants. Les réussites et leurs gains précèdent la vérification du principal ; une victoire annule les dangers restants et la consommation.",
      "La résolution suit le plateau de gauche à droite. Un groupe victorieux rejoint la défausse ; la main restante est ensuite défaussée puis repiochée à cinq. Les récupérations obtenues pendant la résolution s’ajoutent après ce renouvellement.",
      "Les dangers blessent seulement les membres encore engagés sur le plateau. Main, pioche et défausse sont épargnées. Robuste et fragile désignent les PV actuels, avec départage stable. Les blessures persistent ; à 0 PV, le membre est immédiatement épuisé.",
      "Un tour sans départ consomme un vivre. À court de vivres, la famine tue 1, puis 2, puis 4 membres, etc. Aucun avertissement : les pertes sont définitives pour le voyage. Un repas ne remet pas le compteur à zéro.",
      "La famine prend les membres dans la pioche, la défausse, les épuisés, la main puis les objectifs. Les pouvoirs sont épargnés.",
      "Deux réussites simultanées donnent un commandement supplémentaire au prochain tour. Un nouveau lieu ne menace pas pendant son tour d’arrivée.",
      "Traversez les Salines, les Marais ou le Défilé, l’Oasis ou la Cité ensevelie, les Hauts plateaux puis Canaan. Le trajet est consultable pendant la partie.",
      `Entre les régions : +${DIFFICULTIES[this.difficulty].supplies} vivres (plafond 12), retour des épuisés à 1 PV et ${DIFFICULTIES[this.difficulty].healing} soins à répartir. Les équipements restent, les renforcements expirent. La famine est remise à zéro à l’entrée de la région suivante ; les morts restent perdus.`,
      getCaravan(this.banner).name + " : " + getCaravan(this.banner).bonus,
    ], undefined, symbolsLegend());
  }
  notice(text) {
    this.announcer.textContent = text;
    document.querySelector(".v2-notice")?.remove();
    clearTimeout(this.noticeTimer);
    const el = html(
      '<div class="v2-notice" role="alert">' + esc(text) + "</div>",
    );
    document.body.append(el);
    this.noticeTimer = setTimeout(() => el.remove(), 4000);
  }
  renderMenu() {
    // Inside the home screen (launcher), its menu is the only one: profiles, mode, saves.
    const launcher = launcherHost();
    if (launcher?.home) {
      this.cancel();
      this.audio.setMenu(false);
      launcher.home();
      return;
    }
    this.root.className = "screen-menu";
    if (this.mode === "campaign") {
      this.root.replaceChildren(CampaignMenu({ saved: this.savedRun, summaryState: this.savedCampaignState, problem: this.saveProblem,
        onNew: () => this.chooseCaravan(), onResume: () => this.resume(),
        onBack: () => { this.setMode("journey"); this.renderMenu(); },
      }));
      return;
    }
    this.root.replaceChildren(
      html(
        '<main class="menu home-menu title-screen"><div class="menu-header"><button class="quiet-button" data-music>Écouter la musique du menu</button><button class="quiet-button" data-settings>Options</button></div><section class="menu-copy"><p class="eyebrow">Le bronze et le sel</p><h1>CANAAN</h1><div class="menu-actions" aria-label="Choisir une partie"><button class="primary-button menu-mode" data-start>Voyage<small>Cinq étapes jusqu’à Canaan</small></button></div></section></main>',
      ),
    );
    if (this.savedRun) {
      const resume = html(
        '<button class="primary-button" data-resume>Reprendre le voyage<small class="resume-summary">' +
          esc(this.savedSummary) +
          "</small></button>",
      );
      resume.onclick = () => this.resume();
      this.root.querySelector(".menu-actions").prepend(resume);
      this.root.querySelector("[data-start]").textContent =
        "Nouveau voyage";
      this.root.querySelector("[data-start]").className = "secondary-button";
    }
    if (this.saveProblem)
      this.root
        .querySelector(".menu-copy")
        .append(
          html(
            '<details class="menu-save-status"><summary>Sauvegarde du voyage indisponible</summary><p class="save-status">' +
              esc(this.saveProblem) +
              "</p></details>",
          ),
        );
    this.root.querySelector("[data-start]").onclick = () =>
      this.chooseCaravan();
    const campaign = html('<button class="primary-button menu-mode" data-campaign>Campagne<small>Douze chapitres, de la fuite au retour à Canaan</small></button>');
    campaign.onclick = () => { this.setMode("campaign"); this.renderMenu(); };
    this.root.querySelector(".menu-actions").prepend(campaign);
    const tools = html('<div class="menu-tools"></div>');
    const music = this.root.querySelector("[data-music]");
    music.innerHTML = icon("music");
    music.classList.add("menu-music-icon");
    music.setAttribute("aria-label", "Écouter la musique du menu");
    music.title = "Écouter la musique du menu";
    tools.append(music, this.root.querySelector("[data-settings]"));
    this.root.querySelector(".menu-header").append(tools);
    this.root.querySelector("[data-settings]").onclick = () => this.settings();
    music.onclick = () => this.audio.unlock();
    const host = launcherHost();
    if (host?.quit) {
      const quit = html('<button class="secondary-button title-quit" data-quit>Quitter<small>Fermer Canaan</small></button>');
      quit.onclick = () => host.quit();
      this.root.querySelector(".menu-actions").append(quit);
    }
    this.root.querySelector(".home-menu").prepend(titleStage());
  }

  chooseCaravan() {
    this.seedInput = "";
    this.cancel();
    this.audio.unlock();
    this.audio.setMenu(true);
    this.screen = "caravan";
    this.selected = null;
    this.renderSelection();
    this.root.querySelector("h1")?.focus({ preventScroll: true });
  }
  setMode(mode) {
    this.cancel();
    this.mode = mode;
    this.session = mode === "campaign" ? new CampaignSession() : new RegionSession();
    this.saveStore = mode === "campaign" ? new CampaignSaveStore(undefined, saveKey(this.profile, "campaign")) : new RegionSaveStore(undefined, saveKey(this.profile, "journey"));
    const stored = this.saveStore.read();
    this.savedRun = null;
    this.savedCampaignState = null;
    this.saveProblem = stored.error;
    if (stored.save) {
      try {
        const state = this.session.restore(stored.save);
        if (mode === "campaign" || ["playing", "awaiting-choice", "camp", "route-choice"].includes(state.phase)) this.savedRun = stored.save;
        if (mode === "campaign") this.savedCampaignState = state;
        this.savedSummary = `${regionName(state.region)} · ${{ playing: `Tour ${state.turn}`, "awaiting-choice": "Choix en attente", camp: "Halte", "route-choice": "Choix de route", lost: "Tentative terminée", "campaign-complete": "Campagne terminée", won: "Voyage terminé" }[state.phase] ?? "Partie en cours"}`;
      } catch (error) { this.saveProblem = error.message + " Le fichier local est conservé."; }
    }
    this.screen = "menu";
  }
  exportCampaign() {
    const blob = new Blob([JSON.stringify(this.session.exportSave(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob), link = document.createElement("a");
    link.href = url;
    link.download = `canaan-campagne-${this.session.options.seed}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  renderSelection() {
    this.root.className = "screen-menu";
    this.root.replaceChildren(
      CaravanSelection({
        startLabel: this.mode === "campaign" ? "Choisir votre héros →" : undefined,
        selected: this.banner,
        difficulty: this.difficulty,
        seed: this.seedInput,
        onDifficulty: (id) => {
          this.difficulty = id;
        },
        onSeed: (value) => {
          this.seedInput = value;
        },
        onSelect: (id) => {
          this.banner = id;
          this.audio.play("select");
        },
        onStart: () => this.mode === "campaign" ? this.chooseHero() : this.start(),
        onBack: () => this.menu(),
        onSettings: () => this.settings(),
      }),
    );
    if (this.mode === "campaign") {
      this.root.querySelector(".caravan-select-intro").textContent = campaignRouteLabel() + ". Choisissez la bannière et le héros qui conduiront votre caravane.";
      this.root.querySelectorAll("[data-difficulty] option").forEach(option => {
        const setting = CAMPAIGN_DIFFICULTIES[option.value];
        option.textContent = `${DIFFICULTIES[option.value].label} · départ ${setting.suppliesStart} vivres · seuils +${setting.threshold}`;
      });
      this.root.querySelector(".caravan-select-footer p").textContent = "Une activité par halte, identique dans les trois difficultés. Règles expérimentales.";
    }
  }
  chooseHero() {
    this.cancel();
    this.screen = "hero-selection";
    this.renderHeroSelection();
    this.root.querySelector('h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  renderHeroSelection() {
    this.root.className = "screen-menu";
    this.root.replaceChildren(HeroChoices({ selected: this.heroId,
      onSelect: id => { this.heroId = id; this.audio.play('select'); },
      onBack: () => { this.screen = "caravan"; this.renderSelection(); window.scrollTo(0, 0); },
      onStart: () => this.start(), onSettings: () => this.settings(),
    }));
  }
  settleStory(key) {
    if (this.storyEntry === key) this.root.querySelector(".story-unfurl")?.classList.remove("story-unfurl");
    this.storyEntry = key;
  }
  renderPrologue(state) {
    this.root.className = "screen-menu";
    this.root.replaceChildren(PrologueScreen({
      onContinue: () => {
        this.screen = "game";
        void this.present(state, [{type:"region-started",snapshot:state}]);
      },
      onMenu: () => this.menu(),
    }));
    this.settleStory("prologue");
    this.root.querySelector("h1")?.focus({preventScroll:true});
  }
  render(s) {
    this.targetPreview?.cancel();
    if (this.screen === "hero-selection") { this.renderHeroSelection(); return; }
    if (this.screen === "prologue") {
      this.renderPrologue(s);
      return;
    }
    if (this.screen === "caravan") {
      this.renderSelection();
      return;
    }
    if (this.screen !== "game" && this.screen !== "route-map") {
      this.renderMenu();
      return;
    }
    if (holdCampaignBoard(s, this.busy, Boolean(this.root.querySelector(".board")))) return;
    const atCamp = ["camp", "route-choice", "confrontation-choice"].includes(s.phase) ||
      s.decision?.resumePhase === "camp";
    const finished = ["campaign-complete", "lost", "won"].includes(s.phase);
    if (!finished || !this.busy) {
      this.audio.setScene(finished ? "end" : atCamp ? "camp" :
        s.region.id === "sarel-flight" ? "sarel" : "game", s.region.id);
    }
    if (s.campaign && s.phase === "confrontation-choice") {
      this.root.className = "screen-menu";
      this.root.replaceChildren(ConfrontationChoice(s, { onChoose: chapterId => this.send({ type: "CHOOSE_CONFRONTATION", chapterId }), onMenu: () => this.menu(), onExport: () => this.exportCampaign() }));
      return;
    }
    if (s.campaign && ((["camp", "campaign-complete", "lost"].includes(s.phase) && !(this.busy && s.phase === "lost" && this.root.querySelector(".board"))) || s.decision?.resumePhase === "camp")) {
      this.root.className = "screen-menu";
      this.root.replaceChildren(CampaignStop(s, { busy: this.busy,
        onActivity: activity => this.send({ type: "CAMP_ACTIVITY", activity }),
        onLeave: () => this.send({ type: "LEAVE_CAMP" }), onMenu: () => this.menu(),
        onRetry: () => this.send({ type: "RETRY_CHAPTER" }), onExport: () => this.exportCampaign(), onInspect: c => this.inspect(c),
        onDecision: () => this.showDecision(this.session.getState()),
      }));
      this.settleStory(`campaign-${s.region.id}-${s.phase === "campaign-complete" ? "victory" : "stop"}`);
      return;
    }
    if (this.screen === "route-map" || s.phase === "route-choice") {
      this.root.className = "screen-menu";
      this.root.replaceChildren(
        RouteScreen(s, {
          choosing: s.phase === "route-choice",
          busy: this.busy,
          onChoose: (regionId) => this.send({ type: "CHOOSE_ROUTE", regionId }),
          onBack: () => {
            if (s.phase === "route-choice") this.menu();
            else {
              this.screen = "game";
              this.render(s);
            }
          },
          onSettings: () => this.settings(),
        }),
      );
      return;
    }
    if (s.phase === "camp") {
      this.root.className = "screen-menu";
      this.root.replaceChildren(
        CampScreen(s, {
          busy: this.busy,
          page: this.campPage ?? 0,
          onPage: (page) => {
            this.campPage = page;
            this.render(s);
          },
          onHeal: (cardId) => this.send({ type: "CAMP_HEAL", cardId }),
          onLeave: () => this.send({ type: "LEAVE_CAMP" }),
          onMenu: () => this.menu(),
          onSettings: () => this.settings(),
        }),
      );
      this.settleStory("camp:" + s.region.id);
      return;
    }
    if (!this.busy && ["lost", "won"].includes(s.phase)) {
      const won = s.phase === "won";
      this.root.className = "screen-menu";
      const options = this.session.options;
      this.root.replaceChildren(
        EndScreen(s, options, {
          onNew: () => this.chooseCaravan(),
          onMenu: () => this.menu(),
          onReplay: () => {
            this.banner = s.banner;
            this.difficulty = options.difficulty;
            this.seedInput = String(options.seed);
            this.start(true);
          },
          onObjective: (o) => this.inspectObjective(s, o),
          onExport: (report) => {
            const blob = new Blob(
              [
                JSON.stringify(
                  { report, save: this.session.exportSave() },
                  null,
                  2,
                ),
              ],
              { type: "application/json" },
            );
            const url = URL.createObjectURL(blob),
              link = document.createElement("a");
            link.href = url;
            link.download =
              "canaan-" + options.seed + "-" + options.difficulty + ".json";
            link.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          },
        }),
      );
      this.settleStory(s.phase + ":" + s.region.id);
      return;
    }
    const scroll = this.root.querySelector(".hand-cards")?.scrollLeft ?? 0;
    // On a phone the board scrolls: choosing a card must not send it back to the top.
    const oldBoard = this.root.querySelector(".board");
    const boardScroll = oldBoard?.dataset.region === s.region.id ? oldBoard.scrollTop : 0;
    this.root.className = "screen-game";
    const shell = html(
      '<div class="game-shell v2-shell' + (s.campaign ? ' campaign-shell' : '') + '" data-resolving="' +
        this.busy +
        '"><header class="game-header"><div class="wordmark">CANAAN<small>LE BRONZE ET LE SEL</small></div><div class="v2-region-heading">' +
        esc(regionName(s.region)) +
        " <small>" +
        getCaravan(this.banner).name +
        (nextPressure(s) ? " · événement T" + nextPressure(s).turn : "") +
        '</small></div><div class="header-status">Tour ' +
        s.turn +
        '</div><nav><button class="quiet-button header-route" data-route>' + routeProgress(s) + '</button><button class="quiet-button header-menu" data-settings aria-label="Menu : règles, options, quitter">Menu</button></nav></header><main class="game-layout"><div class="board-slot"></div><div class="hand-slot"><div class="targeting-status" hidden><span role="status"></span><button type="button" class="quiet-button">Annuler</button></div></div><div class="resources-slot"></div></main><footer class="game-footer"><span data-target-keys></span><span>' +
        esc(DIFFICULTIES[this.session.options.difficulty].label) +
        " · Graine " +
        this.session.options.seed +
        " · Affectations irréversibles</span></footer></div>",
    );
    // The region's painted scene is the board itself: places open like windows in it.
    const scene = regionScene(s.region.id);
    if (scene) shell.classList.add("has-scene");
    // Set on the page itself, so the scene also fills the margins of wide screens.
    if (scene) this.root.style?.setProperty("--region-scene", `url("${scene}")`);
    else this.root.style?.removeProperty("--region-scene");
    shell.querySelector(".board-slot").append(
      RegionBoard(s, this.session.engine, {
        selected: this.selected,
        onAssign: (id, drag) => this.assign(id, drag),
        onInspect: (c) => this.inspect(c),
        onPay: (id) => this.send({ type: "PAY_OBJECTIVE", objectiveId: id }),
        onDragPreview: () => this.dragged,
        onGlobalDrop: (id) => this.playGlobal(id),
        onDetails: (o) => this.inspectObjective(s, o),
      }),
    );
    shell.querySelector(".hand-slot").append(
      RegionHand(s, {
        selected: this.selected,
        onSelect: (id) => this.select(id),
        onPlayGlobal: (id) => this.playGlobal(id),
        onDropObjective: (objectiveId, cardId) => this.assign(objectiveId, cardId),
        onTargetPreview: (objectiveId, cardId) => objectiveId ? this.targetPreview?.show(objectiveId, cardId, { arrow: false }) : this.targetPreview?.clear(),
        onDrag: (id) => {
          this.dragged = id;
          const card = s.zones.hand.find((c) => c.id === id);
          const board = this.root.querySelector(".board");
          board?.classList.toggle(
            "is-global-drop-target",
            canPlayGlobalPower(s, card),
          );
          if (!id) board?.classList.remove("is-global-over");
          if (!id) this.targetPreview?.clear();
          for (const objective of s.objectives) {
            const el = this.root.querySelector("#objective-" + objective.id);
            el?.classList.toggle(
              "is-drop-target",
              canTargetObjective(s, card, objective),
            );
            if (!id) el?.classList.remove("is-over");
          }
        },
      }),
    );
    shell.querySelector(".targeting-status button").onclick = () => this.select(this.selected);
    shell.querySelector(".resources-slot").append(
      RegionResources(s, {
        onPressure: () => this.textDialog("pressure", "Dangers de la région", pressureLines(s)),
        onEnd: () => this.endTurn(),
        onZone: (zone) => this.list(zone),
        onLog: () => {
          const sheet = html('<section class="journal-sheet"><h2>' + (s.campaign ? "Journal du chapitre" : "Journal du voyage") + '</h2><div class="journal-turns">' + journalMarkup(s, esc, icon) + "</div></section>");
          sheet.prepend(closeButton(() => this.dialog.close()));
          // The journal opens as a panel along the right edge, beside its tab, not in the middle.
          this.dialog.open("log", sheet);
        },
      }),
    );
    // The title is no longer a way out: leaving goes through Menu › Sauvegarder et quitter.
    shell.querySelector("[data-route]").onclick = () => {
      if (s.campaign) {
        const sheet = CampaignRoute(s, [...(s.region.aids ?? []), ...campaignFactLines(s.campaign.facts)]);
        sheet.prepend(closeButton(() => this.dialog.close()));
        this.dialog.open("campaign-progress", sheet);
        return;
      }
      this.screen = "route-map";
      this.render(s);
    };
    shell.querySelector("[data-route]").disabled = this.busy;
    shell.querySelector("[data-settings]").onclick = () => this.gameMenu();
    const chip = s.campaign ? heroChip(s) : null;
    if (chip) {
      chip.disabled = this.busy;
      chip.onclick = () => this.heroTalent();
      shell.querySelector('nav').prepend(chip);
    }
    const locked =
      this.busy || (s.phase !== "playing" && !this.reviewingDecision);
    shell.querySelector(".board-slot").inert = locked;
    shell.querySelector(".hand-slot").inert = locked;
    shell.querySelector(".resources-slot").inert = locked;
    shell.querySelector(".end-turn").disabled =
      this.busy || s.phase !== "playing";
    shell.querySelector("[data-settings]").disabled = this.busy;
    if (this.reviewingDecision && s.decision) {
      const review = html(
        '<div class="decision-review" role="status"><span>Consultation du plateau · choix en attente</span><button class="primary-button">Revenir au choix</button></div>',
      );
      review.querySelector("button").onclick = () => {
        this.reviewingDecision = false;
        this.render(this.session.getState());
        this.showDecision(this.session.getState());
      };
      shell.querySelector("nav").replaceChildren(review);
    }
    this.root.replaceChildren(shell);
    shell.querySelector("[data-target-keys]").textContent = this.controlHint();
    this.updateTargetingStatus(s);
    this.root.querySelector(".hand-cards").scrollLeft = scroll;
    this.root.querySelector(".board").scrollTop = boardScroll;
    this.assignmentMotion?.sync();
    this.targetPreview ??= new TargetPreview(this.root);
    this.targetPreview.bind(s, this.session.engine, this.selected, this.busy);
  }
  menu() {
    // Inside the home screen (launcher), "Menu" goes back to it: one title, one menu.
    const host = launcherHost();
    if (host?.home) {
      this.cancel();
      this.audio.setMenu(false);
      host.home();
      return;
    }
    this.cancel();
    this.screen = "menu";
    this.selected = null;
    this.audio.setMenu(true);
    this.renderMenu();
  }
  destroy() {
    this.cancel();
    this.audio.destroy();
    this.dialog.destroy();
    this.announcer.remove();
    clearTimeout(this.noticeTimer);
    document.querySelector(".v2-notice")?.remove();
    document.removeEventListener("visibilitychange", this.onVisibility);
    document.removeEventListener("keydown", this.onKey);
    this.removeWheelScroll?.();
    this.input?.destroy();
    this.tutorial?.destroy();
  }
}
