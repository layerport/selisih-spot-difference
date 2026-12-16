// hints.js — the hint button: it spotlights one difference the player has
// not found yet, for a few seconds, and costs points. Hints are limited
// per level so they stay a lifeline, not a crutch.

import { unfoundDiffs } from './differences.js';

export const HINT_DURATION_MS = 2600;
export const HINT_COST = 50;
export const HINTS_PER_LEVEL = 3;

export function createHintState() {
  return {
    left: HINTS_PER_LEVEL,
    active: null, // { diff, until }
  };
}

/**
 * Spend one hint. Returns the difference to spotlight, or null when there
 * are no hints left or nothing left to find. `now` is a performance.now()
 * timestamp; the ring stays up until HINT_DURATION_MS later.
 */
export function useHint(hints, diffState, now) {
  if (hints.left <= 0) return null;
  const remaining = unfoundDiffs(diffState);
  if (remaining.length === 0) return null;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  hints.left -= 1;
  hints.active = { diff: pick, until: now + HINT_DURATION_MS };
  return pick;
}

export function clearExpiredHint(hints, now) {
  if (hints.active && now > hints.active.until) hints.active = null;
}

export function hintedDiff(hints, now) {
  if (!hints.active) return null;
  if (now > hints.active.until) return null;
  return hints.active.diff;
}
