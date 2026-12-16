// timer.js — the countdown that puts pressure on the hunt. The timer is
// pure data: game.js drives it from requestAnimationFrame and asks it for
// the display string and the bar fraction.

export function createTimer(totalSeconds) {
  return {
    total: totalSeconds,
    left: totalSeconds,
    lastWholeSecond: totalSeconds,
  };
}

/** Advance the timer by dt seconds. Returns 'tick' when a whole second passed, 'expired' at zero. */
export function advanceTimer(timer, dt) {
  if (timer.left <= 0) return 'expired';
  timer.left = Math.max(0, timer.left - dt);
  const whole = Math.ceil(timer.left);
  if (whole !== timer.lastWholeSecond) {
    timer.lastWholeSecond = whole;
    if (timer.left <= 0) return 'expired';
    return 'tick';
  }
  if (timer.left <= 0) return 'expired';
  return null;
}

/** Time penalty for a wrong click. Never drops below zero. */
export function penaliseTimer(timer, seconds) {
  timer.left = Math.max(0, timer.left - seconds);
  timer.lastWholeSecond = Math.ceil(timer.left);
}

export function timerExpired(timer) {
  return timer.left <= 0;
}

export function timerFraction(timer) {
  return timer.total > 0 ? timer.left / timer.total : 0;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

export function isLowTime(timer) {
  return timer.left <= 15;
}
