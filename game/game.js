// game.js — Selisih's conductor: level flow, the render loop, mouse and
// keyboard input, and the wiring between the HUD, the timer, the score,
// the hints and the sounds. The pictures live in scenes.js, the rules in
// differences.js / score.js / hints.js / timer.js, the marks in markers.js.

import { SCENES, CANVAS_W, CANVAS_H } from './scenes.js';
import {
  createDifferenceState, hitDifference, markFound, allFound,
  foundCount, remainingCount, foundEntries,
} from './differences.js';
import { drawFoundMarker, drawHintRing, drawWrongMark, drawCrosshair } from './markers.js';
import { createTimer, advanceTimer, penaliseTimer, timerExpired, isLowTime } from './timer.js';
import {
  createScore, awardFind, awardWrong, chargeHint, timeBonus, starsForLevel,
  WRONG_POINT_PENALTY, WRONG_TIME_PENALTY,
} from './score.js';
import { createHintState, useHint, clearExpiredHint, hintedDiff, HINT_COST } from './hints.js';
import {
  playClick, playFound, playWrong, playHint, playTick,
  playLevelClear, playWin, playLose, isMuted, setMuted,
} from './audio.js';
import {
  updateHud, flashMessage, showOverlay, hideOverlay,
  showStartScreen, showLevelScreen, showLevelCompleteScreen,
  showWinScreen, showLoseScreen,
} from './ui.js';

const BEST_KEY = 'selisih-best-score';

const leftCanvas = document.getElementById('canvas-left');
const rightCanvas = document.getElementById('canvas-right');
const leftCtx = leftCanvas.getContext('2d');
const rightCtx = rightCanvas.getContext('2d');

const game = {
  phase: 'menu', // menu | playing | over
  levelIndex: 0,
  scene: SCENES[0],
  diffState: createDifferenceState(SCENES[0]),
  hints: createHintState(),
  levelScore: createScore(),
  totalScore: 0,
  perLevel: [],
  timer: createTimer(SCENES[0].timeLimit),
  wrongMarks: [], // { x, y, panel, at }
  crosshair: { x: CANVAS_W / 2, y: CANVAS_H / 2, panel: 'left', visible: false },
  best: 0,
  lastFrame: 0,
};

function loadBest() {
  try {
    game.best = Number(window.localStorage.getItem(BEST_KEY) || 0) || 0;
  } catch {
    game.best = 0;
  }
}

function saveBest() {
  try {
    window.localStorage.setItem(BEST_KEY, String(game.best));
  } catch {
    // storage unavailable: best score just lives for this session
  }
}

/** Start (or restart) a level from scratch. */
function startLevel(index) {
  game.levelIndex = index;
  game.scene = SCENES[index];
  game.diffState = createDifferenceState(game.scene);
  game.hints = createHintState();
  game.levelScore = createScore();
  game.timer = createTimer(game.scene.timeLimit);
  game.wrongMarks = [];
  game.crosshair = { x: CANVAS_W / 2, y: CANVAS_H / 2, panel: 'left', visible: false };
  game.phase = 'playing';
  hideOverlay();
  flashMessage(`Level ${index + 1} — ${game.scene.name}: temukan ${game.scene.diffs.length} perbedaan!`);
  refreshHud();
}

function refreshHud() {
  updateHud({
    scene: game.scene,
    found: foundCount(game.diffState),
    total: game.diffState.total,
    score: game.totalScore + game.levelScore.points,
    combo: game.levelScore.combo,
    timer: game.timer,
    hintsLeft: game.hints.left,
    muted: isMuted(),
  });
}

/** Draw both panels: the scene, found markers, hint ring, wrong marks, crosshair. */
function render(now) {
  const { scene, diffState } = game;
  scene.draw(leftCtx, 0);
  scene.draw(rightCtx, 1);
  for (const { diff, at } of foundEntries(diffState)) {
    drawFoundMarker(leftCtx, diff, at, now);
    drawFoundMarker(rightCtx, diff, at, now);
  }
  const hint = hintedDiff(game.hints, now);
  if (hint) {
    drawHintRing(leftCtx, hint, now);
    drawHintRing(rightCtx, hint, now);
  }
  for (const mark of game.wrongMarks) {
    const ctx = mark.panel === 'left' ? leftCtx : rightCtx;
    drawWrongMark(ctx, mark, now);
  }
  game.wrongMarks = game.wrongMarks.filter((m) => now - m.at <= 650);
  if (game.crosshair.visible && game.phase === 'playing') {
    const ctx = game.crosshair.panel === 'left' ? leftCtx : rightCtx;
    drawCrosshair(ctx, game.crosshair.x, game.crosshair.y, true);
  }
}

/** A click (mouse or keyboard) at canvas coordinates on one panel. */
function clickAt(panel, x, y, now) {
  if (game.phase !== 'playing') return;
  const diff = hitDifference(game.diffState, x, y);
  if (diff) {
    markFound(game.diffState, diff, now);
    const earned = awardFind(game.levelScore);
    playFound(game.levelScore.combo);
    flashMessage(`Ketemu! ${diff.label} — +${earned} poin`, 'good');
    if (allFound(game.diffState)) levelComplete();
  } else {
    awardWrong(game.levelScore);
    penaliseTimer(game.timer, WRONG_TIME_PENALTY);
    game.wrongMarks.push({ x, y, panel, at: now });
    const canvas = panel === 'left' ? leftCanvas : rightCanvas;
    canvas.classList.remove('shake');
    void canvas.offsetWidth; // restart the shake animation
    canvas.classList.add('shake');
    playWrong();
    flashMessage(`Bukan di situ! −${WRONG_POINT_PENALTY} poin, −${WRONG_TIME_PENALTY} detik`, 'bad');
    if (timerExpired(game.timer)) levelFailed();
  }
  refreshHud();
}

function levelComplete() {
  game.phase = 'over';
  const bonus = timeBonus(game.timer.left);
  const levelPoints = game.levelScore.points + bonus;
  const stars = starsForLevel(game.levelScore);
  game.totalScore += levelPoints;
  game.perLevel[game.levelIndex] = { score: levelPoints, stars };
  playLevelClear();
  flashMessage(`Semua ${game.scene.diffs.length} perbedaan ketemu! Bonus waktu +${bonus}`, 'good');
  refreshHud();
  const isLast = game.levelIndex >= SCENES.length - 1;
  showLevelCompleteScreen({
    scene: game.scene,
    levelIndex: game.levelIndex,
    bonus,
    levelScore: levelPoints,
    totalScore: game.totalScore,
    stars,
    onNext: () => {
      if (isLast) showWin();
      else startLevel(game.levelIndex + 1);
    },
    onReplay: () => startLevel(game.levelIndex),
    onLevels: () => showLevels(),
  });
}

function showWin() {
  game.phase = 'over';
  const isNewBest = game.totalScore > game.best;
  if (isNewBest) {
    game.best = game.totalScore;
    saveBest();
  }
  playWin();
  showWinScreen({
    totalScore: game.totalScore,
    best: game.best,
    isNewBest,
    perLevel: game.perLevel,
    onReplay: () => { game.totalScore = 0; game.perLevel = []; startLevel(0); },
    onLevels: () => showLevels(),
  });
}

function levelFailed() {
  game.phase = 'over';
  playLose();
  showLoseScreen({
    scene: game.scene,
    found: foundCount(game.diffState),
    total: game.diffState.total,
    onRetry: () => startLevel(game.levelIndex),
    onLevels: () => showLevels(),
  });
}

function showLevels() {
  game.phase = 'menu';
  showLevelScreen({
    onPick: (i) => { game.totalScore = 0; game.perLevel = []; startLevel(i); },
    onBack: () => showStart(),
  });
}

function showStart() {
  game.phase = 'menu';
  // a quiet backdrop behind the start card: the first scene, unplayed
  game.scene = SCENES[0];
  game.diffState = createDifferenceState(game.scene);
  game.hints = createHintState();
  game.timer = createTimer(game.scene.timeLimit);
  showStartScreen({
    best: game.best,
    onStart: () => { game.totalScore = 0; game.perLevel = []; startLevel(0); },
    onPickLevel: () => showLevels(),
  });
}

function useHintNow(now) {
  if (game.phase !== 'playing') return;
  const picked = useHint(game.hints, game.diffState, now);
  if (!picked) {
    flashMessage(game.hints.left <= 0 ? 'Petunjuk habis untuk level ini.' : 'Semua perbedaan sudah ketemu!', 'bad');
    playWrong();
    return;
  }
  chargeHint(game.levelScore, HINT_COST);
  playHint();
  flashMessage(`Petunjuk: cari di sekitar lingkaran kuning… (−${HINT_COST} poin)`);
  refreshHud();
}

// ---- input: mouse -------------------------------------------------------

function canvasPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

function bindPanel(canvas, panel) {
  canvas.addEventListener('click', (ev) => {
    const p = canvasPoint(canvas, ev.clientX, ev.clientY);
    game.crosshair = { x: p.x, y: p.y, panel, visible: true };
    clickAt(panel, p.x, p.y, performance.now());
  });
  canvas.addEventListener('mousemove', (ev) => {
    const p = canvasPoint(canvas, ev.clientX, ev.clientY);
    game.crosshair = { x: p.x, y: p.y, panel, visible: true };
  });
}
bindPanel(leftCanvas, 'left');
bindPanel(rightCanvas, 'right');

// ---- input: keyboard ----------------------------------------------------

window.addEventListener('keydown', (ev) => {
  const now = performance.now();
  const step = ev.shiftKey ? 48 : 14;
  const c = game.crosshair;
  switch (ev.key) {
    case 'ArrowLeft': c.x = Math.max(0, c.x - step); c.visible = true; ev.preventDefault(); break;
    case 'ArrowRight': c.x = Math.min(CANVAS_W, c.x + step); c.visible = true; ev.preventDefault(); break;
    case 'ArrowUp': c.y = Math.max(0, c.y - step); c.visible = true; ev.preventDefault(); break;
    case 'ArrowDown': c.y = Math.min(CANVAS_H, c.y + step); c.visible = true; ev.preventDefault(); break;
    case 'Tab':
      c.panel = c.panel === 'left' ? 'right' : 'left';
      c.visible = true; ev.preventDefault(); break;
    case 'Enter':
    case ' ':
      if (game.phase === 'playing') { c.visible = true; clickAt(c.panel, c.x, c.y, now); }
      ev.preventDefault(); break;
    case 'h': case 'H': useHintNow(now); break;
    case 'm': case 'M': setMuted(!isMuted()); refreshHud(); break;
    case 'r': case 'R': if (game.phase === 'playing') startLevel(game.levelIndex); break;
    default: break;
  }
});

// ---- buttons ------------------------------------------------------------

document.getElementById('btn-hint').addEventListener('click', () => useHintNow(performance.now()));
document.getElementById('btn-sound').addEventListener('click', () => { setMuted(!isMuted()); refreshHud(); });
document.getElementById('btn-restart').addEventListener('click', () => {
  if (game.phase === 'playing' || game.phase === 'over') startLevel(game.levelIndex);
});
document.getElementById('btn-levels').addEventListener('click', () => showLevels());

// ---- main loop ----------------------------------------------------------

function frame(now) {
  const dt = Math.min(0.1, (now - game.lastFrame) / 1000 || 0);
  game.lastFrame = now;
  if (game.phase === 'playing') {
    const result = advanceTimer(game.timer, dt);
    if (result === 'tick' && isLowTime(game.timer)) playTick();
    if (result === 'expired') {
      refreshHud();
      render(now);
      levelFailed();
      requestAnimationFrame(frame);
      return;
    }
    clearExpiredHint(game.hints, now);
    refreshHud();
  }
  render(now);
  requestAnimationFrame(frame);
}

// ---- boot ---------------------------------------------------------------

loadBest();
showStart();
requestAnimationFrame(frame);

// A small handle for play-testing and screenshots: window.Selisih exposes
// the live game state (read-only enough for a test driver to click at a
// difference's canvas coordinates and watch the counter move).
window.Selisih = {
  game,
  SCENES,
  clickAt: (panel, x, y) => clickAt(panel, x, y, performance.now()),
  startLevel,
};
