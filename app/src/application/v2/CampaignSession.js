import { createCampaignEngine } from "./createCampaignEngine.js";
const MAX_COMMANDS = 4096;

/** Campaign boundary. The supplied campaign engine owns rules and checkpoints. */
export class CampaignSession {
  #state;
  #options;
  #commands = [];
  #engine;

  constructor(options = { seed: 1, difficulty: "normal", banner: "builders" }, engine = createCampaignEngine()) {
    if (!engine || typeof engine.createRun !== "function" || typeof engine.dispatch !== "function")
      throw new Error("Un moteur de campagne est requis.");
    if (!options || !Number.isInteger(options.seed) || options.seed < 0 || options.seed > 0xffffffff ||
        typeof options.difficulty !== "string" || !options.difficulty)
      throw new Error("Les options de campagne sont invalides.");
    this.#engine = engine;
    this.#options = structuredClone(options);
    this.#state = engine.createRun(structuredClone(options));
    if (this.#state.campaign?.heroes?.id) this.#options.heroId = this.#state.campaign.heroes.id;
    if (!this.#state?.rulesetId?.startsWith("campaign."))
      throw new Error("Les règles du voyage ne peuvent pas servir de campagne.");
  }

  getState() { return structuredClone(this.#state); }
  get engine() { return this.#engine; }
  get options() { return structuredClone(this.#options); }

  send(command) {
    if (!command || typeof command.type !== "string" || this.#commands.length >= MAX_COMMANDS)
      return { state: this.getState(), events: [], error: "Commande de campagne invalide ou journal plein." };
    // Isolate both the caller and the current state, even if an engine rejects late.
    const input = structuredClone(command);
    const result = this.#engine.dispatch(this.getState(), structuredClone(input));
    if (!result.error) {
      this.#state = structuredClone(result.state);
      this.#commands.push(input);
    }
    return structuredClone({ ...result, state: this.#state });
  }

  exportSave() {
    return structuredClone({
      format: "canaan-campaign", version: 1, rulesetId: this.#state.rulesetId,
      options: this.#options, commands: this.#commands,
      ...(this.#state.recallRandom ? { recall: "random" } : {}),
    });
  }

  restore(save) {
    if (!save || save.format !== "canaan-campaign" || save.version !== 1 ||
        save.rulesetId !== this.#state.rulesetId)
      throw new Error("Cette sauvegarde de campagne appartient à une version incompatible.");
    if (!Array.isArray(save.commands) || save.commands.length > MAX_COMMANDS)
      throw new Error("Le journal de campagne est illisible.");
    const candidate = new CampaignSession(save.options, this.#engine);
    if (candidate.#state.rulesetId !== save.rulesetId)
      throw new Error("Les options ne correspondent pas aux règles de campagne.");
    // A save from before the random Rappel au camp replays with the rule it was played with.
    if (save.recall !== "random") delete candidate.#state.recallRandom;
    for (const command of save.commands) {
      if (candidate.send(command).error)
        throw new Error("La sauvegarde de campagne contient une action invalide.");
    }
    this.#state = candidate.#state;
    this.#options = candidate.#options;
    this.#commands = candidate.#commands;
    return this.getState();
  }
}
