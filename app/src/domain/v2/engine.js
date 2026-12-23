import { foundationContent } from "../../content/v2/foundation.js";
import { shuffle } from "../random.js";
import { RuleError, requireRule, integer } from "./errors.js";
import { assertUniqueCards } from "./zones.js";
import { scopeKey } from "./modifiers.js";
import { conditions } from "./conditions.js";
import { commands, commandEffects } from "./commands.js";
import { cardEffects } from "./effects/cards.js";
import { survivalEffects } from "./effects/survival.js";
import { turnEffects } from "./effects/turn.js";
import { decisionEffects } from "./effects/decisions.js";
const defaults = Object.freeze({
  suppliesStart: 9,
  suppliesCap: 12,
  commandPerTurn: 2,
  commandCap: 3,
  handSize: 5,
  effectBudget: 256,
});
function registry(builtins, additions) {
  const result = Object.assign(Object.create(null), builtins);
  for (const [name, handler] of Object.entries(additions ?? {})) {
    if (Object.hasOwn(result, name) || typeof handler !== "function")
      throw new Error(`Invalid or duplicate handler: ${name}`);
    result[name] = handler;
  }
  return Object.freeze(result);
}
// Explicit trusted engine variants; saved data can never install handlers.
function effectRegistry(builtins, extensions) {
  const overrides = extensions.effectOverrides ?? {};
  for (const [name, handler] of Object.entries(overrides)) {
    if (!Object.hasOwn(builtins, name) || typeof handler !== "function")
      throw new Error(`Invalid effect override: ${name}`);
  }
  return registry({ ...builtins, ...overrides }, extensions.effects);
}
function commandRegistry(additions = {}) {
  const executors = registry(
    commands,
    Object.fromEntries(
      Object.entries(additions).map(([name, value]) => [
        name,
        typeof value === "function" ? value : value.execute,
      ]),
    ),
  );
  return Object.freeze(
    Object.fromEntries(
      Object.entries(executors).map(([name, execute]) => {
        const phases = additions[name]?.phases ?? [
          name === "CHOOSE_DECISION" ? "awaiting-choice" : "playing",
        ];
        if (
          !Array.isArray(phases) ||
          !phases.length ||
          phases.some((p) => typeof p !== "string")
        )
          throw new Error("Invalid command phases: " + name);
        return [
          name,
          Object.freeze({ execute, phases: Object.freeze([...phases]) }),
        ];
      }),
    ),
  );
}
/** Trusted code extensions are installed once, never persisted in the run. */
export function createEngine({
  content = foundationContent,
  extensions = {},
  rulesetId = "canaan.v2.foundation.3",
  captureSnapshots = true,
  protectEvaluationInputs = true,
} = {}) {
  const catalog = structuredClone(content);
  const handlers = {
    commands: commandRegistry(extensions.commands),
    conditions: registry(conditions, extensions.conditions),
    effects: effectRegistry(
      {
        ...cardEffects,
        ...survivalEffects,
        ...turnEffects,
        ...decisionEffects,
        ...commandEffects,
      },
      extensions,
    ),
  };
  const rules = (extensions.rules ?? []).map((rule) => ({
    ...rule,
    limit: rule.limit ? { ...rule.limit } : undefined,
    effects: structuredClone(rule.effects),
  }));
  const ids = new Set();
  for (const rule of rules) {
    if (
      !rule.id ||
      ids.has(rule.id) ||
      !rule.on ||
      !Array.isArray(rule.effects)
    )
      throw new Error("Invalid trigger rule");
    ids.add(rule.id);
    if (rule.limit) {
      integer(rule.limit.max, "Limite", 1);
      scopeKey({ region: { index: 0 }, turn: 1 }, rule.limit.scope);
    }
  }
  function evaluate(state, objective, condition = objective.condition) {
    const handler = handlers.conditions[condition.type];
    if (!handler) throw new Error(`Unknown condition: ${condition.type}`);
    return Boolean(
      handler(state, objective, condition, (s, o, c) => evaluate(s, o, c)),
    );
  }
  function context(state, events) {
    const ctx = {
      state,
      evaluate: (o) => evaluate(state, o),
      prepend: (effects) => {
        requireRule(Array.isArray(effects), "Effets invalides.");
        state.pendingEffects.unshift(...structuredClone(effects));
      },
      emit: (type, details = {}) => {
        const event = { id: state.nextId++, type, ...structuredClone(details) };
        state.log.unshift(event);
        state.log = state.log.slice(0, 60);
        const reactions = [];
        for (const rule of rules) {
          if (rule.on !== type) continue;
          const key = rule.limit
            ? `${scopeKey(state, rule.limit.scope)}:${rule.id}`
            : null;
          if (key && (state.triggerUses[key] ?? 0) >= rule.limit.max) continue;
          if (
            rule.when &&
            !rule.when(structuredClone(state), structuredClone(event))
          )
            continue;
          if (key) state.triggerUses[key] = (state.triggerUses[key] ?? 0) + 1;
          reactions.push(
            ...rule.effects.map((effect) => ({
              ...effect,
              sourceEvent: structuredClone(event),
            })),
          );
        }
        if (reactions.length) ctx.prepend(reactions);
        events.push(
          captureSnapshots
            ? { ...event, snapshot: structuredClone(state) }
            : structuredClone(event),
        );
      },
    };
    return ctx;
  }
  function drain(ctx) {
    while (ctx.state.pendingEffects.length && !ctx.state.decision) {
      requireRule(
        ++ctx.state.resolutionSteps <= ctx.state.config.effectBudget,
        "Limite de résolution atteinte.",
      );
      const effect = ctx.state.pendingEffects.shift(),
        handler = handlers.effects[effect.type];
      if (!handler) throw new Error(`Unknown effect: ${effect.type}`);
      handler(ctx, effect);
    }
  }
  function createRun({ seed = 1, config = {} } = {}) {
    integer(seed, "Graine");
    for (const key of Object.keys(config))
      requireRule(Object.hasOwn(defaults, key), "Configuration inconnue.");
    const settings = { ...defaults, ...config };
    for (const [key, value] of Object.entries(settings))
      integer(value, key, key === "suppliesStart" ? 0 : 1);
    requireRule(
      settings.suppliesStart <= settings.suppliesCap &&
        settings.commandPerTurn <= settings.commandCap,
      "Configuration incohérente.",
    );
    const cards = catalog.cards.map((c) =>
      c.type === "minion"
        ? { ...structuredClone(c), maxHp: c.hp, status: "active" }
        : { ...structuredClone(c), status: "ready" },
    );
    requireRule(
      new Set(cards.map((c) => c.id)).size === cards.length,
      "Identifiants de cartes dupliqués.",
    );
    for (const c of cards) {
      requireRule(
        ["minion", "power"].includes(c.type),
        "Type de carte inconnu.",
      );
      if (c.type === "power") integer(c.commandCost, "Coût de pouvoir", 1);
    }
    const objectives = [
      catalog.region.main,
      ...catalog.region.encounters.slice(0, 4),
    ].map((o) => ({
      ...structuredClone(o),
      attached: [],
      status: "active",
      bornTurn: 0,
    }));
    requireRule(
      new Set(objectives.map((o) => o.id)).size === objectives.length,
      "Objectifs dupliqués.",
    );
    const state = {
      version: 2,
      rulesetId,
      contentId: catalog.region.id,
      rng: seed >>> 0,
      // Rappel au camp draws among the discarded members. Saves made before this rule replay
      // with the old one (the longest discarded), see the sessions' restore.
      recallRandom: true,
      phase: "playing",
      turn: 1,
      config: settings,
      resources: {
        supplies: settings.suppliesStart,
        command: settings.commandPerTurn,
      },
      region: {
        id: catalog.region.id,
        index: 1,
        famineCount: 0,
        preparations: [],
        remaining: structuredClone(catalog.region.encounters.slice(4)),
      },
      zones: { deck: cards, discard: [], exhausted: [], hand: [], burned: [] },
      objectives,
      modifiers: [],
      triggerUses: {},
      nextCommandBonus: 0,
      pendingEffects: [],
      pendingRecoveries: [],
      decision: null,
      resolutionSteps: 0,
      nextId: 1,
      log: [],
      cardCount: cards.length,
    };
    shuffle(state, state.zones.deck);
    const ctx = context(state, []);
    ctx.prepend([{ type: "draw", count: settings.handSize }]);
    drain(ctx);
    assertUniqueCards(state);
    return structuredClone(state);
  }
  function dispatch(previous, command) {
    const state = structuredClone(previous),
      events = [];
    const ctx = context(state, events);
    try {
      requireRule(
        previous.version === 2 &&
          previous.rulesetId === rulesetId &&
          previous.contentId === catalog.region.id,
        "Version de partie incompatible.",
      );
      requireRule(
        command && typeof command.type === "string",
        "Commande invalide.",
      );
      const handler = Object.hasOwn(handlers.commands, command.type)
        ? handlers.commands[command.type]
        : undefined;
      requireRule(handler, "Commande inconnue.");
      requireRule(
        handler.phases.includes(state.phase),
        "La partie attend une autre action.",
      );
      if (command.type !== "CHOOSE_DECISION") state.resolutionSteps = 0;
      handler.execute(ctx, structuredClone(command));
      drain(ctx);
      assertUniqueCards(state);
      return { state, events, error: null };
    } catch (error) {
      if (!(error instanceof RuleError)) throw error;
      return { state: previous, events: [], error: error.message };
    }
  }
  function replay(initial, commandLog) {
    let state = structuredClone(initial);
    for (const command of commandLog) {
      const result = dispatch(state, command);
      requireRule(!result.error, `Rejeu invalide : ${result.error}`);
      state = result.state;
    }
    return state;
  }
  return Object.freeze({
    createRun,
    dispatch,
    replay,
    evaluate: (state, objective) =>
      evaluate(
        protectEvaluationInputs ? structuredClone(state) : state,
        protectEvaluationInputs ? structuredClone(objective) : objective,
      ),
  });
}
