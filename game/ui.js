// ui.js — everything the player reads: the HUD, the toast message, and the
// overlay cards (start, level select, level complete, win, lose). The game
// logic lives in game.js; this file only touches the DOM.

import { SCENES } from './scenes.js';
import { formatTime, timerFraction, isLowTime } from './timer.js';
import { HINTS_PER_LEVEL } from './hints.js';

function el(id) {
  return document.getElementById(id);
}

const overlay = () => el('overlay');
const card = () => el('overlay-card');

export function showOverlay(html) {
  card().innerHTML = html;
  overlay().classList.add('show');
}

export function hideOverlay() {
  overlay().classList.remove('show');
  card().innerHTML = '';
}

export function updateHud({ scene, found, total, score, combo, timer, hintsLeft, muted }) {
  const hud = el('hud');
  hud.hidden = false;
  el('hud-level').textContent = `Level ${SCENES.indexOf(scene) + 1} · ${scene.name}`;
  el('hud-found').textContent = `Ditemukan ${found}/${total} · Tersisa ${total - found}`;
  el('hud-score').textContent = `Skor ${score}`;
  const comboEl = el('hud-combo');
  comboEl.hidden = combo < 2;
  if (combo >= 2) comboEl.textContent = `Kombo ×${combo}`;
  el('hud-clock').textContent = formatTime(timer.left);
  const fill = el('timebar-fill');
  fill.style.width = `${Math.max(0, timerFraction(timer) * 100)}%`;
  const timeBox = el('hud-time');
  const low = isLowTime(timer);
  timeBox.classList.toggle('low', low);
  timeBox.parentElement.querySelector('.timebar').classList.toggle('low', low);
  el('hint-count').textContent = `(${hintsLeft})`;
  el('btn-hint').disabled = hintsLeft <= 0;
  const soundBtn = el('btn-sound');
  soundBtn.textContent = muted ? '🔇 Senyap' : '🔊 Suara';
  soundBtn.classList.toggle('muted', muted);
}

export function flashMessage(text, kind = '') {
  const m = el('message');
  m.textContent = text;
  m.className = kind;
}

function stars(n) {
  return '★'.repeat(n) + '☆'.repeat(3 - n);
}

export function showStartScreen({ best, onStart, onPickLevel }) {
  const bestLine = best > 0 ? `<p>Skor terbaikmu: <strong>${best}</strong></p>` : '';
  showOverlay(`
    <h2>🔍 Selisih</h2>
    <p><strong>Cari perbedaan di dua gambar yang hampir sama!</strong><br>
    Klik perbedaannya di Gambar A <em>atau</em> Gambar B — keduanya benar.
    Ada <strong>3 level</strong>: Pasar Pagi (7), Taman Bunga (8), Perpustakaan (9).
    Makin jauh, makin sedikit waktunya.</p>
    <ul>
      <li>✅ Ketemu: <strong>+100 poin</strong>, kombo menaikkan bonus</li>
      <li>❌ Salah klik: <strong>−25 poin dan −3 detik</strong></li>
      <li>💡 Petunjuk: sorot satu perbedaan (−50 poin, 3× per level)</li>
      <li>⌨️ Keyboard: panah = bidikan, Enter = klik, H = petunjuk, Tab = ganti gambar</li>
    </ul>
    ${bestLine}
    <div class="row">
      <button id="ov-start" type="button">▶ Mulai Bermain</button>
      <button id="ov-levels" type="button" class="secondary">Pilih Level</button>
    </div>`);
  el('ov-start').addEventListener('click', onStart);
  el('ov-levels').addEventListener('click', onPickLevel);
}

export function showLevelScreen({ onPick, onBack }) {
  const buttons = SCENES.map((s, i) => `
    <button type="button" data-level="${i}">
      Level ${i + 1} — ${s.name}<small>${s.diffs.length} perbedaan · ${formatTime(s.timeLimit)}</small>
    </button>`).join('');
  showOverlay(`
    <h2>Pilih Level</h2>
    <p>Semua level terbuka — main yang mana dulu?</p>
    <div class="level-pick">${buttons}</div>
    <div class="row"><button id="ov-back" type="button" class="secondary">← Kembali</button></div>`);
  card().querySelectorAll('[data-level]').forEach((b) => {
    b.addEventListener('click', () => onPick(Number(b.dataset.level)));
  });
  el('ov-back').addEventListener('click', onBack);
}

export function showLevelCompleteScreen({ scene, levelIndex, bonus, levelScore, totalScore, stars: n, onNext, onReplay, onLevels }) {
  const isLast = levelIndex >= SCENES.length - 1;
  showOverlay(`
    <h2>🎉 Level Selesai!</h2>
    <p>Kamu menemukan semua <strong>${scene.diffs.length} perbedaan</strong> di <strong>${scene.name}</strong>.</p>
    <div class="stars" aria-label="${n} dari 3 bintang">${stars(n)}</div>
    <p>Bonus waktu: <strong>+${bonus}</strong> &nbsp;·&nbsp; Skor level: <strong>${levelScore}</strong><br>
    Skor total: <strong>${totalScore}</strong></p>
    <div class="row">
      ${isLast
        ? '<button id="ov-next" type="button">🏆 Lihat Hasil Akhir</button>'
        : '<button id="ov-next" type="button">Lanjut ke Level Berikutnya →</button>'}
      <button id="ov-replay" type="button" class="secondary">↻ Ulangi Level</button>
      <button id="ov-levels" type="button" class="secondary">Pilih Level</button>
    </div>`);
  el('ov-next').addEventListener('click', onNext);
  el('ov-replay').addEventListener('click', onReplay);
  el('ov-levels').addEventListener('click', onLevels);
}

export function showWinScreen({ totalScore, best, isNewBest, perLevel, onReplay, onLevels }) {
  const rows = perLevel.map((p, i) =>
    `<li>Level ${i + 1} ${SCENES[i].name}: <strong>${p.score}</strong> poin ${stars(p.stars)}</li>`).join('');
  showOverlay(`
    <h2>🏆 Kamu Menang!</h2>
    <p>Semua perbedaan di ketiga tempat sudah ketemu.<br>
    Kamu memang mata elang, pemburu selisih sejati!</p>
    <div class="big-score">${totalScore}</div>
    <p>${isNewBest ? '🎖️ <strong>Skor terbaik baru!</strong>' : `Skor terbaik: <strong>${best}</strong>`}</p>
    <ul>${rows}</ul>
    <div class="row">
      <button id="ov-again" type="button">↻ Main Lagi dari Level 1</button>
      <button id="ov-levels" type="button" class="secondary">Pilih Level</button>
    </div>`);
  el('ov-again').addEventListener('click', onReplay);
  el('ov-levels').addEventListener('click', onLevels);
}

export function showLoseScreen({ scene, found, total, onRetry, onLevels }) {
  showOverlay(`
    <h2>⏰ Waktu Habis!</h2>
    <p>Di <strong>${scene.name}</strong> kamu menemukan <strong>${found} dari ${total}</strong> perbedaan.
    ${total - found} masih bersembunyi… coba lagi, kali ini lebih cepat!</p>
    <div class="row">
      <button id="ov-retry" type="button">↻ Coba Lagi</button>
      <button id="ov-levels" type="button" class="secondary">Pilih Level</button>
    </div>`);
  el('ov-retry').addEventListener('click', onRetry);
  el('ov-levels').addEventListener('click', onLevels);
}

export { HINTS_PER_LEVEL };
