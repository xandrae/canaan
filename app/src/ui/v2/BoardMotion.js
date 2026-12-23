// Small motions of the board that say what just happened without words: a place that
// lights up when won, an opponent that crumbles away, a gauge that fills, a reward that
// flies to the pile it joins. Pure presentation: nothing here reads or changes the rules.

const reduced = () => Boolean(globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
const off = (ctx) => reduced() || Boolean(ctx?.isSkipping?.());
const speed = (ctx) => ctx?.getSpeed?.() || 1;

function overlay(node, className) {
  const el = document.createElement("span");
  el.className = className;
  el.setAttribute("aria-hidden", "true");
  if (getComputedStyle(node).position === "static") node.style.position = "relative";
  node.append(el);
  return el;
}

/** The gauge value before the board is redrawn, to fill it from there afterwards. */
export const gaugeValue = (node) => {
  const bar = node?.querySelector?.("progress");
  return bar ? Number(bar.value) : null;
};

/** The redrawn gauge climbs from its old value instead of jumping. */
export function fillGauge(node, from, ctx) {
  const bar = node?.querySelector?.("progress");
  if (!bar || from == null || off(ctx)) return;
  const to = Number(bar.value);
  if (!(to > from)) return;
  const ms = 460 / speed(ctx), start = performance.now();
  bar.classList.add("is-filling");
  bar.value = from;
  const step = (now) => {
    if (!bar.isConnected) return;
    const t = Math.min(1, (now - start) / ms);
    bar.value = from + (to - from) * (1 - (1 - t) ** 3);
    if (t < 1) requestAnimationFrame(step);
    else {
      bar.value = to;
      bar.classList.remove("is-filling");
    }
  };
  requestAnimationFrame(step);
}

/** A won place takes its colours back in a sweep of light; a beaten opponent crumbles to dust. */
export function celebrate(node, ctx, { antagonist = false } = {}) {
  if (!node || off(ctx)) return;
  const ms = 640 / speed(ctx);
  const art = node.querySelector?.(".objective-landscape");
  if (!art?.animate || typeof document === "undefined") return;
  if (antagonist) {
    art?.animate(
      [
        { filter: "none", opacity: 1, transform: "none" },
        { filter: "grayscale(1) brightness(1.5) blur(2px)", opacity: 0.3, transform: "translateY(-8px) scale(1.04)", offset: 0.55 },
        { filter: "saturate(.25)", opacity: 1, transform: "none" },
      ],
      { duration: ms, easing: "ease-out" },
    );
    const dust = overlay(node, "fx-dust");
    dust.animate(
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, offset: 0.3 },
        { opacity: 0, transform: "translateY(-46px)" },
      ],
      { duration: ms, easing: "ease-out" },
    ).finished.then(() => dust.remove(), () => dust.remove());
    return;
  }
  art?.animate(
    [
      { filter: "saturate(.2) brightness(.75)" },
      { filter: "saturate(1.6) brightness(1.3)", offset: 0.45 },
      { filter: "none" },
    ],
    { duration: ms, easing: "ease-out" },
  );
  const sweep = overlay(node, "fx-sweep");
  sweep.animate(
    [{ transform: "translateX(-110%)", opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: "translateX(110%)", opacity: 0 }],
    { duration: ms, easing: "cubic-bezier(.4,0,.2,1)" },
  ).finished.then(() => sweep.remove(), () => sweep.remove());
  // A gold seal is pressed onto the place and the frame glows: the place is won.
  const seal = overlay(node, "fx-seal");
  seal.innerHTML = "<b>✓</b><span>Accompli</span>";
  seal.animate(
    [
      { opacity: 0, transform: "translate(-50%,-50%) scale(2.2) rotate(-14deg)" },
      { opacity: 1, transform: "translate(-50%,-50%) scale(.92) rotate(-8deg)", offset: 0.22 },
      { opacity: 1, transform: "translate(-50%,-50%) scale(1) rotate(-8deg)", offset: 0.3 },
      { opacity: 1, transform: "translate(-50%,-50%) scale(1) rotate(-8deg)", offset: 0.85 },
      { opacity: 0, transform: "translate(-50%,-50%) scale(1.05) rotate(-8deg)" },
    ],
    { duration: ms * 2.2, easing: "ease-out", fill: "forwards" },
  ).finished.then(() => seal.remove(), () => seal.remove());
  node.animate?.(
    [{ boxShadow: "0 0 0 0 #f4d58d00" }, { boxShadow: "0 0 0 4px #f4d58d, 0 0 28px 6px #f4d58dcc", offset: 0.3 }, { boxShadow: "0 0 0 0 #f4d58d00" }],
    { duration: ms * 2.2, easing: "ease-out" },
  );
}

/**
 * A reward leaves the place that gave it and arcs to where it goes (a recruit or a power
 * to the discard pile). Returns how long the flight lasts, 0 when nothing flies.
 */
export function rewardFlight(from, to, ctx, kind = "member") {
  if (!from?.getBoundingClientRect || !to?.getBoundingClientRect || off(ctx)) return 0;
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
  if (!a.width || !b.width) return 0;
  const spark = document.createElement("span");
  spark.className = "reward-spark reward-spark-" + kind;
  spark.setAttribute("aria-hidden", "true");
  spark.style.left = a.left + a.width / 2 - 20 + "px";
  spark.style.top = a.top + a.height / 2 - 20 + "px";
  document.body.append(spark);
  const dx = Math.round(b.left + b.width / 2 - (a.left + a.width / 2));
  const dy = Math.round(b.top + b.height / 2 - (a.top + a.height / 2));
  const lift = Math.min(180, Math.abs(dx) * 0.3 + 60);
  const ms = 560 / speed(ctx);
  spark.animate(
    [
      { transform: "translate(0,0) scale(.5)", opacity: 0 },
      { transform: `translate(${dx * 0.45}px,${dy * 0.45 - lift}px) scale(1.2)`, opacity: 1, offset: 0.45 },
      { transform: `translate(${dx}px,${dy}px) scale(.55)`, opacity: 0.9 },
    ],
    { duration: ms, easing: "cubic-bezier(.45,0,.55,1)" },
  ).finished.then(
    () => {
      spark.remove();
      to.animate?.([{ scale: "1" }, { scale: "1.16" }, { scale: "1" }], { duration: 280, easing: "ease-out" });
    },
    () => spark.remove(),
  );
  return ms;
}

/** The supplies counter swells green when it rises, red when it falls. */
export function bumpCounter(root, gain, ctx) {
  const value = root?.querySelector?.(".v2-resources-values b");
  if (!value?.animate || off(ctx)) return;
  value.animate(
    [
      { scale: "1", color: "inherit" },
      { scale: "1.35", color: gain ? "#7fd07a" : "#e0705a", offset: 0.35 },
      { scale: "1", color: "inherit" },
    ],
    { duration: 620 / speed(ctx), easing: "ease-out" },
  );
}
