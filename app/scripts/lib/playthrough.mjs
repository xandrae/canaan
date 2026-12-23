// Plays whole games by the public commands, to open every region and chapter in the interface checks.
import { JourneySession } from "../../src/application/v2/JourneySession.js";
import { CampaignSession } from "../../src/application/v2/CampaignSession.js";
import { excellentPlan } from "./player-profiles.mjs";
import { campaignPlan } from "./campaign-profiles.mjs";
import { routeNode } from "../../src/content/v2/journey.js";
import { CAMPAIGN_CONFRONTATIONS } from "../../src/content/v2/campaign.js";

export const FINISHED = ["won", "lost", "campaign-complete"];

/** The next command of a careful player (null when the game is over). */
export function nextCommand(session, { route = [] } = {}) {
  const s = session.getState();
  if (FINISHED.includes(s.phase)) return null;
  if (s.phase === "route-choice") {
    const { next } = routeNode(s.region.id);
    return { type: "CHOOSE_ROUTE", regionId: next.find((id) => route.includes(id)) ?? next[0] };
  }
  if (s.phase === "confrontation-choice")
    return { type: "CHOOSE_CONFRONTATION", chapterId: CAMPAIGN_CONFRONTATIONS.find((c) => !s.campaign.confrontations.includes(c.id)).id };
  if (!s.campaign) return excellentPlan(session.engine, s)[0];
  // Care goes to the hero first: losing the hero loses the chapter.
  const care = s.decision?.options.filter((o) => o.actionLabel === "Soigner +1 PV") ?? [];
  if (care.length) {
    const id = s.campaign.heroes.cardIds[0];
    return { type: "CHOOSE_DECISION", decisionId: s.decision.id, optionId: (care.find((o) => (o.cardId ?? o.id) === id) ?? care[0]).id };
  }
  return campaignPlan(session.engine, s, "prudent");
}

/** Plays to the end. onState(state, session) sees every step, before its command. */
export function playToEnd(mode, options, { route, onState } = {}) {
  const session = mode === "campaign" ? new CampaignSession(options) : new JourneySession(options);
  for (let i = 0; i < 1600; i++) {
    const s = session.getState();
    onState?.(s, session);
    const command = nextCommand(session, { route });
    if (!command) return session;
    const { error } = session.send(command);
    if (error) throw new Error(`${error} ${JSON.stringify(command)}`);
  }
  throw new Error("Partie trop longue");
}
