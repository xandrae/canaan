import { DIFFICULTIES } from "../../content/v2/difficulties.js";
import { html, escapeHtml as esc } from "../dom.js";
import { icon } from "../icons.js";
import { CARAVANS as caravans } from "../../content/v2/caravans.js";
// Each caravan is shown by its own scene, banner and landscape (Annexes/caravanes-images).
const art = (id, part) => new URL(`../../../public/assets/ui/caravans/caravan-${id}-${part}.webp`, import.meta.url).href;
/** What each difficulty means, in a sentence, then what the camp gives between regions. */
const DIFFICULTY_TEXT = {
  normal: "Pour découvrir Canaan : la halte entre deux régions soigne largement et refait les réserves.",
  hard: "La halte aide sans tout réparer : il faut ménager ses membres et ses vivres.",
  extreme: "Aucune aide à la halte : chaque blessure et chaque vivre perdus le restent.",
};
export function difficultyDescription(id) {
  const d = DIFFICULTIES[id];
  const camp = d.healing || d.supplies
    ? `À chaque halte : ${d.healing} soins à répartir et +${d.supplies} vivres`
    : "À chaque halte : ni soins ni vivres";
  return `${DIFFICULTY_TEXT[id] ?? ""} ${camp} ; les membres épuisés reviennent à ${d.recoveredHp} PV.`.trim();
}
/** Choosing a caravan configures a future run; it never dispatches a game command. */
export function CaravanSelection({
  selected,
  difficulty = "normal",
  seed = "",
  onDifficulty = () => {},
  onSeed = () => {},
  onSelect,
  onStart,
  onBack,
  onSettings,
  startLabel,
}) {
  const el = html(
    '<main class="caravan-select has-caravan-art"><div class="caravan-backdrops" aria-hidden="true">' + caravans.map((c) => '<span data-backdrop="' + c.id + '" style="background-image:url(' + art(c.id, "backdrop") + ')"></span>').join("") + '</div><header class="caravan-select-header"><span class="eyebrow">Préparer le départ</span><button class="quiet-button" data-settings>Options</button></header><section class="caravan-select-content"><h1 tabindex="-1">Choisissez votre caravane</h1><p class="caravan-select-intro">Les compagnons de départ sont les mêmes. Choisissez le bonus de votre bannière.</p><div class="caravan-tabs" role="group" aria-label="Choisir une caravane">' +
      caravans
        .map(
          (c) =>
            '<button type="button" data-caravan-tab="' +
            c.id +
            '" aria-pressed="' +
            (selected === c.id) +
            '">' +
            esc(c.name) +
            "</button>",
        )
        .join("") +
      '</div><fieldset class="caravan-options"><legend class="sr-only">Caravane de départ</legend>' +
      caravans
        .map(
          (c) =>
            '<label class="caravan-option" data-caravan="' + c.id + '"><input type="radio" name="caravan" value="' +
            c.id +
            '" ' +
            (selected === c.id ? "checked" : "") +
            '><span class="caravan-art" aria-hidden="true" style="--scene:url(' + art(c.id, "scene") + ')"><img class="caravan-banner" src="' + art(c.id, "banner") + '" alt="" width="120" height="200" loading="lazy"></span><span class="caravan-motto">' + esc(c.motto) + '</span><span class="caravan-emblem">' +
            icon(c.domain) +
            '</span><span class="caravan-name">' +
            esc(c.name) +
            '</span><span class="caravan-bonus"><small>Votre bannière</small>' +
            esc(c.bonus) +
            '</span></label>',
        )
        .join("") +
      '</fieldset><div class="expedition-options"><div class="difficulty-choice"><span class="difficulty-title" id="difficulty-title">Difficulté</span><div class="difficulty-tabs" role="radiogroup" aria-labelledby="difficulty-title">' +
      Object.entries(DIFFICULTIES)
        .map(
          ([id, d]) =>
            '<button type="button" role="radio" data-difficulty="' + id + '" aria-checked="' + (id === difficulty) + '" tabindex="' + (id === difficulty ? 0 : -1) + '">' + esc(d.label) + "</button>",
        )
        .join("") +
      '</div><p class="difficulty-description" aria-live="polite">' + esc(difficultyDescription(difficulty)) + '</p></div><label>Graine (facultatif)<input data-seed aria-label="Graine de l’expédition" inputmode="numeric" placeholder="Aléatoire à chaque départ" value="' +
      esc(seed) +
      '"><small>Même graine et mêmes paramètres : même départ.</small></label></div></section><footer class="caravan-select-footer"><button class="secondary-button" data-back>← Retour au menu</button><p>Votre choix s’applique à cette expédition.</p><button class="primary-button" data-depart></button></footer></main>',
  );
  const update = () => {
    const choice = caravans.find(
      (c) => c.id === el.querySelector("input:checked")?.value,
    );
    el.querySelectorAll("[data-caravan-tab]").forEach((b) =>
      b.setAttribute(
        "aria-pressed",
        String(b.dataset.caravanTab === choice?.id),
      ),
    );
    el.dataset.caravan = choice?.id ?? "builders";
    el.querySelector("[data-depart]").textContent =
      startLabel ?? "Partir avec les " + (choice?.name ?? "Bâtisseurs") + " →";
  };
  el.querySelectorAll('input[name="caravan"]').forEach(
    (input) =>
      (input.onchange = () => {
        onSelect(input.value);
        update();
      }),
  );
  el.querySelectorAll("[data-caravan-tab]").forEach(
    (b) =>
      (b.onclick = () => {
        el.querySelector(
          'input[value="' + b.dataset.caravanTab + '"]',
        ).checked = true;
        onSelect(b.dataset.caravanTab);
        update();
      }),
  );
  const seedInput = el.querySelector("[data-seed]");
  seedInput.oninput = () => {
    onSeed(seedInput.value);
    seedInput.setCustomValidity("");
  };
  // Difficulty: one tab per level; the sentence under them explains the one chosen.
  const levels = [...el.querySelectorAll("[data-difficulty]")];
  const choose = (button, focus = false) => {
    for (const b of levels) {
      const on = b === button;
      b.setAttribute("aria-checked", String(on));
      b.tabIndex = on ? 0 : -1;
    }
    el.querySelector(".difficulty-description").textContent = difficultyDescription(button.dataset.difficulty);
    if (focus) button.focus();
    onDifficulty(button.dataset.difficulty);
  };
  for (const b of levels) {
    b.onclick = () => choose(b);
    b.onkeydown = (e) => {
      // Up and Down leave the tabs without changing the difficulty; so do the ends of the row.
      const next = levels[levels.indexOf(b) + ({ ArrowRight: 1, ArrowLeft: -1 }[e.key] ?? 0)];
      if (!next || next === b) return;
      e.preventDefault();
      choose(next, true);
    };
  }
  el.querySelector("[data-depart]").onclick = () => {
    const v = seedInput.value.trim();
    seedInput.setCustomValidity(
      !v || (/^[0-9]+$/.test(v) && Number(v) <= 0xffffffff)
        ? ""
        : "Entrez un entier entre 0 et 4294967295.",
    );
    if (seedInput.reportValidity()) onStart();
  };
  el.querySelector("[data-back]").onclick = onBack;
  el.querySelector("[data-settings]").onclick = onSettings;
  update();
  return el;
}
