import { createRegionEngine } from "./createRegionEngine.js";
export class RegionSession {
  #state;
  #options;
  #commands;
  constructor(options = {}, engine = createRegionEngine()) {
    this.engine = engine;
    this.restart(options);
  }
  restart(options = {}) {
    const canonical = structuredClone({
      seed: options.seed ?? 1,
      banner: options.banner ?? "builders",
      config: options.config ?? {},
    });
    const state = this.engine.createRun(canonical);
    this.#options = canonical;
    this.#commands = [];
    this.#state = state;
    return this.getState();
  }
  exportSave() {
    return structuredClone({
      format: "canaan-region",
      version: 1,
      rulesetId: this.#state.rulesetId,
      options: this.#options,
      commands: this.#commands,
      ...(this.#state.recallRandom ? { recall: "random" } : {}),
    });
  }
  restore(save) {
    // Reconstruct through validated commands, never trust a serialized game state.
    if (
      !save ||
      save.format !== "canaan-region" ||
      save.version !== 1 ||
      save.rulesetId !== this.#state.rulesetId
    )
      throw new Error(
        "Cette sauvegarde appartient à une version incompatible.",
      );
    if (
      !save.options ||
      !Number.isInteger(save.options.seed) ||
      save.options.seed < 0 ||
      save.options.seed > 0xffffffff ||
      !Array.isArray(save.commands) ||
      save.commands.length > 4096
    )
      throw new Error("La sauvegarde est illisible.");
    const candidate = new RegionSession(save.options, this.engine);
    // A save from before the random Rappel au camp replays with the rule it was played with.
    if (save.recall !== "random") delete candidate.#state.recallRandom;
    for (const command of save.commands) {
      const result = candidate.send(command);
      if (result.error)
        throw new Error("La sauvegarde contient une action invalide.");
    }
    this.#state = candidate.getState();
    this.#options = structuredClone(candidate.#options);
    this.#commands = structuredClone(candidate.#commands);
    return this.getState();
  }
  getState() {
    return structuredClone(this.#state);
  }
  send(command) {
    const result = this.engine.dispatch(this.#state, command);
    if (!result.error) {
      this.#state = result.state;
      this.#commands.push(structuredClone(command));
    }
    return structuredClone(result);
  }
}
