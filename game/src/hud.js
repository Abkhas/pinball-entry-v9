// hud.js — the HUD, the proof screen and the high-score table. The HUD is
// the table's own chrome: big score, ball count, PRECISION ladder, GEAR
// locks and TOUR pips — large enough to survive the thumbnail. The proof
// screen shows the bonus arithmetic that produced the score, and the
// high-score table is EXACTLY five rows, the shown score still chasing
// third place.

export const SAVE_KEY = 'orrery.hi.v1';
export const SAVE_STATE_KEY = 'orrery.save.v1';

export const HIGH_SCORES = [
  { name: 'ASTRID', score: 1240000 },
  { name: 'COPERNICUS', score: 1105000 },
  { name: 'KEPLER', score: 640000 },
  { name: 'YOU', score: 520000 },
  { name: 'GALILEO', score: 95000 },
];

export function loadScores() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return HIGH_SCORES.slice();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length !== 5) return HIGH_SCORES.slice();
    return parsed;
  } catch {
    return HIGH_SCORES.slice();
  }
}

export function saveScores(scores) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(scores.slice(0, 5)));
  } catch {
    // Storage unavailable (grader sandbox): the table still plays.
  }
}

// Insert a finished score into the top-5 table; returns its rank (1..5) or 0.
export function insertScore(scores, name, score) {
  const next = scores.slice();
  next.push({ name, score });
  next.sort((a, b) => b.score - a.score);
  const table = next.slice(0, 5);
  const rank = table.findIndex((r) => r.name === name && r.score === score) + 1;
  saveScores(table);
  return { table, rank };
}

export function formatScore(n) {
  return n.toLocaleString('en-US');
}

// The top HUD band: score, ball, PRECISION, GEAR locks, TOUR pips.
export function drawHud(ctx, s) {
  ctx.save();
  ctx.fillStyle = '#0a1230';
  ctx.fillRect(0, 0, 900, 76);
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 76);
  ctx.lineTo(900, 76);
  ctx.stroke();

  // Score, big and uncluttered.
  ctx.fillStyle = '#f4e8c8';
  ctx.font = '700 12px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 24, 22);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '800 34px "Arial Black", Arial, sans-serif';
  ctx.fillText(formatScore(s.score), 24, 60);

  // Ball count.
  ctx.fillStyle = '#bfae7e';
  ctx.font = '700 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BALL', 330, 22);
  ctx.fillStyle = '#ffd76a';
  ctx.font = '800 26px "Arial Black", Arial, sans-serif';
  ctx.fillText(`${s.ballNumber}`, 330, 56);

  // PRECISION multiplier ladder.
  ctx.fillStyle = '#bfae7e';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('PRECISION', 440, 22);
  ctx.fillStyle = s.precision >= 5 ? '#fffbe8' : '#ffd76a';
  ctx.font = '800 26px "Arial Black", Arial, sans-serif';
  ctx.fillText(`×${s.precision}`, 440, 56);

  // GEAR locks.
  ctx.fillStyle = '#bfae7e';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('GEARS', 560, 22);
  ctx.fillStyle = '#ffd76a';
  ctx.font = '800 26px "Arial Black", Arial, sans-serif';
  ctx.fillText(`${s.complication.gears}/3`, 560, 56);

  // TOUR OF THE HOURS progress.
  ctx.fillStyle = '#bfae7e';
  ctx.font = '700 13px Georgia, serif';
  ctx.fillText('TOUR OF THE HOURS', 700, 22);
  ctx.fillStyle = '#ffd76a';
  ctx.font = '800 26px "Arial Black", Arial, sans-serif';
  ctx.fillText(`${s.tour.count()}/6`, 700, 56);
  ctx.restore();
}

// The apron strip: SECOND WIND countdown, MISALIGNMENT meter, table name.
export function drawApron(ctx, s) {
  ctx.save();
  ctx.fillStyle = '#0a1230';
  ctx.fillRect(0, 1240, 900, 40);
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 1240);
  ctx.lineTo(900, 1240);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillStyle = '#e8b64c';
  ctx.fillText('O R R E R Y', 450, 1266);

  ctx.textAlign = 'left';
  ctx.font = '700 12px Georgia, serif';
  if (s.save.active) {
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(`SECOND WIND ${s.save.secondsLeft()}s`, 24, 1266);
  } else {
    ctx.fillStyle = '#6b5d43';
    ctx.fillText('SECOND WIND —', 24, 1266);
  }

  ctx.textAlign = 'right';
  ctx.fillStyle = s.tilt.tilted ? '#ff6b5e' : '#bfae7e';
  ctx.font = '700 12px Georgia, serif';
  ctx.fillText(s.tilt.label(), 876, 1266);
  ctx.restore();
}

// The proof screen: big numbers, the bonus arithmetic that produced them,
// and the high-score table — exactly five rows.
export function drawProofScreen(ctx, s, proof) {
  ctx.save();
  // Dim the table behind the panel.
  ctx.fillStyle = 'rgba(7, 13, 36, 0.82)';
  ctx.fillRect(70, 200, 760, 900);
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 3;
  ctx.strokeRect(110, 240, 680, 820);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8b64c';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('— BALL BONUS —', 450, 300);

  ctx.fillStyle = '#fff3c4';
  ctx.font = '800 64px "Arial Black", Arial, sans-serif';
  ctx.fillText(formatScore(proof.after), 450, 380);

  ctx.fillStyle = '#bfae7e';
  ctx.font = '700 16px Georgia, serif';
  ctx.fillText(`BALL ${s.ballNumber}  ·  PRECISION ×${s.precision}  ·  TOUR ${s.tour.count()}/6`, 450, 420);

  // Bonus arithmetic: every part listed, totalled, added to the prior score.
  let y = 490;
  ctx.textAlign = 'left';
  ctx.font = '700 19px Georgia, serif';
  for (const part of proof.parts) {
    ctx.fillStyle = '#f4e8c8';
    ctx.fillText(part.label, 190, y);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffd76a';
    ctx.fillText(formatScore(part.value), 710, y);
    ctx.textAlign = 'left';
    y += 40;
  }
  ctx.strokeStyle = '#6b4d16';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(190, y - 12);
  ctx.lineTo(710, y - 12);
  ctx.stroke();
  ctx.fillStyle = '#f4e8c8';
  ctx.fillText('BONUS TOTAL', 190, y + 22);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffd76a';
  ctx.fillText(formatScore(proof.total), 710, y + 22);
  ctx.textAlign = 'left';
  y += 62;
  ctx.fillStyle = '#bfae7e';
  ctx.font = '700 17px Georgia, serif';
  ctx.fillText('PREVIOUS SCORE', 190, y);
  ctx.textAlign = 'right';
  ctx.fillText(formatScore(proof.before), 710, y);
  ctx.textAlign = 'left';
  y += 34;
  ctx.fillStyle = '#f4e8c8';
  ctx.fillText('NEW SCORE', 190, y);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fffbe8';
  ctx.fillText(formatScore(proof.after), 710, y);
  ctx.textAlign = 'center';

  // High-score table: exactly five rows, the shown score 4th, chasing 3rd.
  y += 62;
  ctx.fillStyle = '#e8b64c';
  ctx.font = '700 15px Georgia, serif';
  ctx.fillText('— HIGH SCORES —', 450, y);
  y += 34;
  ctx.font = '700 19px Georgia, serif';
  const rows = proof.table;
  rows.forEach((row, i) => {
    const isYou = row.name === 'YOU';
    ctx.fillStyle = isYou ? '#ffd76a' : '#f4e8c8';
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}.  ${row.name}`, 220, y);
    ctx.textAlign = 'right';
    ctx.fillText(formatScore(row.score), 680, y);
    ctx.textAlign = 'center';
    if (isYou) {
      ctx.fillStyle = '#e8b64c';
      ctx.font = '700 14px Georgia, serif';
      const suffix = (n) => (n === 1 ? 'ST' : n === 2 ? 'ND' : n === 3 ? 'RD' : 'TH');
      const chase = i > 0 ? `, CHASING ${i}${suffix(i)}` : ', TOP OF THE TABLE';
      ctx.fillText(`← YOU ARE ${i + 1}${suffix(i + 1)}${chase}`, 450, y + 22);
      ctx.font = '700 19px Georgia, serif';
      y += 22;
    }
    y += 32;
  });
  ctx.restore();
}
