// markers.js — the satisfying mark drawn on every difference found, the
// pulsing hint ring, and the red X of a wrong click. All drawing is in
// canvas space (640 x 420) so the same code marks both panels.

const MARKER_GREEN = '#2f7a3e';
const MARKER_LIGHT = '#7cc46a';

/** Ease-out-back for the pop-in of a fresh marker. */
function popScale(ageMs) {
  const t = Math.min(ageMs / 260, 1);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

export function drawFoundMarker(ctx, diff, at, now) {
  const age = now - at;
  const s = popScale(age);
  const r = diff.r * s;
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.fillStyle = MARKER_LIGHT; ctx.fill();
  ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = MARKER_GREEN; ctx.lineWidth = 4; ctx.stroke();
  // check mark
  ctx.beginPath();
  ctx.moveTo(diff.x - r * 0.45, diff.y);
  ctx.lineTo(diff.x - r * 0.12, diff.y + r * 0.38);
  ctx.lineTo(diff.x + r * 0.5, diff.y - r * 0.32);
  ctx.strokeStyle = MARKER_GREEN; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

/** A dashed ring that breathes around the hinted difference. */
export function drawHintRing(ctx, diff, now) {
  const pulse = 1 + 0.12 * Math.sin(now / 160);
  const r = diff.r * pulse + 4;
  ctx.save();
  ctx.setLineDash([10, 7]);
  ctx.lineDashOffset = -now / 40;
  ctx.beginPath(); ctx.arc(diff.x, diff.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#e8a13a'; ctx.lineWidth = 4; ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(diff.x, diff.y, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#e8a13a'; ctx.fill();
  ctx.restore();
}

/** A red X that fades out where the player clicked wrongly. */
export function drawWrongMark(ctx, mark, now) {
  const age = now - mark.at;
  if (age > 650) return;
  const alpha = 1 - age / 650;
  const r = 16 + age / 40;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(mark.x - r, mark.y - r); ctx.lineTo(mark.x + r, mark.y + r);
  ctx.moveTo(mark.x + r, mark.y - r); ctx.lineTo(mark.x - r, mark.y + r);
  ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

/** Keyboard crosshair: a small circle with ticks, drawn on the active panel. */
export function drawCrosshair(ctx, x, y, active) {
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2);
  ctx.strokeStyle = active ? '#7a3d0e' : 'rgba(122,61,14,0.45)';
  ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 20, y); ctx.lineTo(x - 8, y);
  ctx.moveTo(x + 8, y); ctx.lineTo(x + 20, y);
  ctx.moveTo(x, y - 20); ctx.lineTo(x, y - 8);
  ctx.moveTo(x, y + 8); ctx.lineTo(x, y + 20);
  ctx.strokeStyle = active ? '#7a3d0e' : 'rgba(122,61,14,0.45)';
  ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2);
  ctx.fillStyle = active ? '#c0392b' : 'rgba(192,57,43,0.5)'; ctx.fill();
  ctx.restore();
}
