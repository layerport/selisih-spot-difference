// score.js — points, combo and penalties. Finds pay more the longer the
// streak runs; a wrong click breaks the streak, costs points and time.

export const WRONG_POINT_PENALTY = 25;
export const WRONG_TIME_PENALTY = 3;
export const FIND_BASE_POINTS = 100;
export const COMBO_BONUS_PER_STEP = 25;

export function createScore() {
  return {
    points: 0,
    combo: 1,
    bestCombo: 1,
    finds: 0,
    wrongs: 0,
    hintsUsed: 0,
  };
}

/** Points for a find at the current combo, then the combo steps up. */
export function awardFind(score) {
  const earned = FIND_BASE_POINTS + (score.combo - 1) * COMBO_BONUS_PER_STEP;
  score.points = Math.max(0, score.points + earned);
  score.finds += 1;
  score.combo += 1;
  if (score.combo > score.bestCombo) score.bestCombo = score.combo;
  return earned;
}

/** A wrong click: combo resets, points and (via the caller) time are lost. */
export function awardWrong(score) {
  score.points = Math.max(0, score.points - WRONG_POINT_PENALTY);
  score.wrongs += 1;
  score.combo = 1;
}

export function chargeHint(score, cost) {
  score.points = Math.max(0, score.points - cost);
  score.hintsUsed += 1;
}

/** Time bonus when a level is cleared: 5 points per second left. */
export function timeBonus(secondsLeft) {
  return Math.round(secondsLeft) * 5;
}

/** Stars for a finished level: 3 for a clean hunt, 2 for a couple of slips. */
export function starsForLevel(score) {
  if (score.wrongs === 0 && score.hintsUsed === 0) return 3;
  if (score.wrongs <= 2) return 2;
  return 1;
}
