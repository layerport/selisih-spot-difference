// differences.js — which differences exist, which are found, and hit-testing.
// A click lands on a difference when it falls inside that difference's
// circle on either panel. Found differences keep their find time so the
// marker can pop in.

export function createDifferenceState(scene) {
  return {
    scene,
    total: scene.diffs.length,
    found: new Map(), // diff id -> { diff, at }
  };
}

export function foundCount(state) {
  return state.found.size;
}

export function remainingCount(state) {
  return state.total - state.found.size;
}

export function allFound(state) {
  return state.found.size >= state.total;
}

export function unfoundDiffs(state) {
  return state.scene.diffs.filter((d) => !state.found.has(d.id));
}

/** The difference under canvas point (x, y), or null when there is none or it is already found. */
export function hitDifference(state, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of state.scene.diffs) {
    if (state.found.has(diff.id)) continue;
    const dx = x - diff.x;
    const dy = y - diff.y;
    const dist = Math.hypot(dx, dy);
    if (dist <= diff.r && dist < bestDist) {
      best = diff;
      bestDist = dist;
    }
  }
  return best;
}

/** Mark a difference found now; returns the stored entry. */
export function markFound(state, diff, now) {
  const entry = { diff, at: now };
  state.found.set(diff.id, entry);
  return entry;
}

/** Found entries in the order they were found. */
export function foundEntries(state) {
  return [...state.found.values()];
}
