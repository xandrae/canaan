// Spatial navigation: from the focused element, pick the best candidate in a direction.
// Pure geometry on plain rectangles ({ left, top, right, bottom }), testable without a DOM.

const center = (r) => ({ x: (r.left + r.right) / 2, y: (r.top + r.bottom) / 2 });

/**
 * @param {{left:number,top:number,right:number,bottom:number}} from
 * @param {{rect:{left:number,top:number,right:number,bottom:number}}[]} candidates
 * @param {"up"|"down"|"left"|"right"} direction
 * @returns the chosen candidate, or null when nothing lies in that direction.
 */
export function pickInDirection(from, candidates, direction) {
  const horizontal = direction === "left" || direction === "right";
  const sign = direction === "right" || direction === "down" ? 1 : -1;
  const a = center(from);
  let best = null, bestScore = Infinity;
  for (const candidate of candidates) {
    const r = candidate.rect;
    if (r === from) continue;
    const b = center(r);
    const along = horizontal ? (b.x - a.x) * sign : (b.y - a.y) * sign;
    if (along <= 1) continue;
    if (isBeside(from, r, horizontal)) continue;
    // Gap between facing edges (0 when they overlap along the movement axis).
    const gap = Math.max(0, horizontal
      ? (sign > 0 ? r.left - from.right : from.left - r.right)
      : (sign > 0 ? r.top - from.bottom : from.top - r.bottom));
    // Distance across the movement axis (0 when the spans overlap).
    const across = horizontal
      ? Math.max(0, r.top - from.bottom, from.top - r.bottom)
      : Math.max(0, r.left - from.right, from.left - r.right);
    const drift = Math.abs(horizontal ? b.y - a.y : b.x - a.x);
    const score = gap + along * 0.2 + across * 3 + drift * 0.15;
    if (score < bestScore) { bestScore = score; best = candidate; }
  }
  return best;
}

/**
 * Two buttons of the same row are beside each other, even when one is centred a few pixels lower:
 * Down must leave the row, and Right must leave the column.
 */
function isBeside(from, r, horizontal) {
  const [start, end, sideStart, sideEnd] = horizontal ? ["left", "right", "top", "bottom"] : ["top", "bottom", "left", "right"];
  const shared = Math.min(from[end], r[end]) - Math.max(from[start], r[start]);
  const apart = from[sideEnd] <= r[sideStart] || r[sideEnd] <= from[sideStart];
  return apart && shared > Math.min(from[end] - from[start], r[end] - r[start]) / 2;
}

/** The candidate closest to a point, for restoring focus after a screen redraw. */
export function nearestTo(point, candidates) {
  let best = null, bestDistance = Infinity;
  for (const candidate of candidates) {
    const c = center(candidate.rect);
    const distance = Math.hypot(c.x - point.x, c.y - point.y);
    if (distance < bestDistance) { bestDistance = distance; best = candidate; }
  }
  return best;
}
