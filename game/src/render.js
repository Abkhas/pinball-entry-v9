// render.js — every pixel of ORRERY, in depth order: a background layer
// (star chart, dome ribs, hanging chains) clearly BEHIND the playfield, a
// mid-ground of gear stations and brass plates, and a foreground layer
// (brass table edge, glow spill, glass reflection) clearly IN FRONT. The
// mid-lower playfield is FILLED — gear trains, dial faces, winding keys,
// riveted plates — so no quadrant ever reads as empty dark space.

import { TABLE_W, TABLE_H, TABLE_OX, TABLE_OY, ORRERY, PLUNGER_LANE, PLUNGER, GEAR_CHAMBERS, HOURS_BANK, PENDULUM, TOUR_STATIONS, DECOR_GEARS, DECOR_DIALS, SLINGSHOTS, RAMPS } from './table.js';
import { PALETTE, LIGHT, LIGHT_FILL, LIGHT_EDGE, LIGHT_GLOW, BALL_LIGHT, FONT_LABEL, FONT_LABEL_BIG, FONT_SMALL, FONT_TINY } from './palette.js';

// Deterministic star field (seeded, so the background never shifts).
function starField() {
  const stars = [];
  let seed = 20261209;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 220; i++) {
    stars.push({ x: rand() * 900, y: rand() * 1280, r: 0.6 + rand() * 1.4, a: 0.25 + rand() * 0.6 });
  }
  return stars;
}
const STARS = starField();

function drawGear(ctx, x, y, r, teeth, rotation, fill, edge) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = fill;
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = a0 + (Math.PI * 2) / teeth / 2;
    const a2 = a0 + (Math.PI * 2) / teeth;
    const rOut = r;
    const rIn = r * 0.82;
    ctx.lineTo(Math.cos(a0) * rOut, Math.sin(a0) * rOut);
    ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
    ctx.lineTo(Math.cos(a1 + 0.12) * rIn, Math.sin(a1 + 0.12) * rIn);
    ctx.lineTo(Math.cos(a2) * rIn, Math.sin(a2) * rIn);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.navy;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
  ctx.fillStyle = edge;
  ctx.fill();
  ctx.restore();
}

function drawDial(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#e8d9a8';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = i % 3 === 0 ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
    ctx.lineTo(Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(-1.1) * r * 0.6, Math.sin(-1.1) * r * 0.6);
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(0.5) * r * 0.85, Math.sin(0.5) * r * 0.85);
  ctx.stroke();
  ctx.restore();
}

function drawStarChart(ctx) {
  ctx.save();
  for (const s of STARS) {
    ctx.globalAlpha = s.a;
    ctx.fillStyle = '#cdd8ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Constellation lines across the dome.
  ctx.strokeStyle = 'rgba(205, 216, 255, 0.28)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(120, 140);
  ctx.lineTo(240, 90);
  ctx.lineTo(360, 130);
  ctx.lineTo(480, 80);
  ctx.lineTo(620, 140);
  ctx.moveTo(200, 300);
  ctx.lineTo(330, 260);
  ctx.lineTo(470, 300);
  ctx.moveTo(80, 700);
  ctx.lineTo(180, 640);
  ctx.lineTo(300, 690);
  ctx.stroke();
  // Observatory dome ribs.
  ctx.strokeStyle = 'rgba(201, 150, 46, 0.35)';
  ctx.lineWidth = 3;
  for (const [x0, x1] of [[90, 810], [210, 690], [690, 90], [810, 210]]) {
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.quadraticCurveTo(450, 420, x1, 0);
    ctx.stroke();
  }
  // Hanging chains at the sides.
  ctx.strokeStyle = 'rgba(191, 174, 126, 0.5)';
  ctx.lineWidth = 2;
  for (const cx of [18, 882]) {
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, 1240);
    ctx.stroke();
    for (let y = 40; y < 1240; y += 46) {
      ctx.beginPath();
      ctx.ellipse(cx, y, 4, 7, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPlayfieldBase(ctx) {
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  // Brass glow centred on the orrery, falling off toward the drain.
  const glow = ctx.createRadialGradient(380, 200, 40, 380, 560, 760);
  glow.addColorStop(0, 'rgba(232, 182, 76, 0.20)');
  glow.addColorStop(0.55, 'rgba(16, 26, 58, 0.94)');
  glow.addColorStop(1, 'rgba(10, 18, 48, 0.97)');
  ctx.fillStyle = PALETTE.navyPlay;
  ctx.fillRect(0, 0, TABLE_W, TABLE_H);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, TABLE_W, TABLE_H);
  // Riveted brass frame around the playfield.
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, TABLE_W - 6, TABLE_H - 6);
  ctx.fillStyle = PALETTE.brassBright;
  for (let x = 24; x < TABLE_W; x += 48) {
    for (const y of [10, TABLE_H - 10]) {
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawDecor(ctx) {
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  for (const g of DECOR_GEARS) {
    drawGear(ctx, g.x, g.y, g.r, g.teeth, g.x * 0.01, '#2a2118', PALETTE.brassDark);
  }
  for (const d of DECOR_DIALS) drawDial(ctx, d.x, d.y, d.r);
  // Winding keys set into the lower brass plates.
  for (const kx of [150, 610]) {
    ctx.save();
    ctx.translate(kx, 1000);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, -34);
    ctx.moveTo(-8, -30);
    ctx.lineTo(8, -30);
    ctx.stroke();
    ctx.restore();
  }
  // Riveted brass plate along the bottom, between the slingshots.
  ctx.fillStyle = '#241c10';
  ctx.fillRect(120, 1052, 520, 34);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 1;
  ctx.strokeRect(120, 1052, 520, 34);
  ctx.fillStyle = PALETTE.brassBright;
  for (let x = 136; x < 640; x += 42) {
    ctx.beginPath();
    ctx.arc(x, 1069, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawOrrery(ctx) {
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  // Concentric rings with planets on visible arms.
  const planets = [
    { ring: 0, angle: 0.7, r: 7, color: '#e8b64c' },
    { ring: 1, angle: 2.4, r: 9, color: '#ffd76a' },
    { ring: 2, angle: 4.1, r: 6, color: '#c9962e' },
    { ring: 3, angle: 5.5, r: 11, color: '#fff3c4' },
  ];
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  for (const r of ORRERY.rings) {
    ctx.beginPath();
    ctx.arc(ORRERY.cx, ORRERY.cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const p of planets) {
    const rr = ORRERY.rings[p.ring];
    const px = ORRERY.cx + Math.cos(p.angle) * rr;
    const py = ORRERY.cy + Math.sin(p.angle) * rr;
    ctx.strokeStyle = PALETTE.brassBright;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ORRERY.cx, ORRERY.cy);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(px, py, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  // The sun: blazing brass heart of the dome.
  const sunGlow = ctx.createRadialGradient(ORRERY.cx, ORRERY.cy, 6, ORRERY.cx, ORRERY.cy, 64);
  sunGlow.addColorStop(0, 'rgba(255, 251, 232, 0.95)');
  sunGlow.addColorStop(0.4, 'rgba(255, 215, 106, 0.55)');
  sunGlow.addColorStop(1, 'rgba(255, 215, 106, 0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(ORRERY.cx, ORRERY.cy, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.goldCore;
  ctx.beginPath();
  ctx.arc(ORRERY.cx, ORRERY.cy, ORRERY.sunR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.font = FONT_LABEL;
  ctx.textAlign = 'center';
  ctx.fillText('ORRERY', ORRERY.cx, ORRERY.cy + 5);
  ctx.restore();
}

function drawRampLane(ctx, def, lit, label, labelPos) {
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  const pts = def.path;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // Lane bed.
  ctx.strokeStyle = lit ? PALETTE.brassBright : '#232a42';
  ctx.lineWidth = 20;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();
  ctx.strokeStyle = lit ? '#fff3c4' : '#3a3f4a';
  ctx.lineWidth = 14;
  ctx.stroke();
  // Direction chevrons along the path.
  ctx.fillStyle = lit ? PALETTE.goldCore : '#4a4038';
  for (let i = 1; i < pts.length - 1; i += 2) {
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    const a = Math.atan2(ny - y, nx - x);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-6, -7);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Name printed beside the lane, never on top of the orrery sun.
  ctx.fillStyle = lit ? '#fffbe8' : '#bfae7e';
  ctx.font = FONT_LABEL_BIG;
  ctx.textAlign = 'center';
  if (lit) {
    ctx.shadowColor = PALETTE.gold;
    ctx.shadowBlur = 18;
  }
  ctx.fillText(label, labelPos[0], labelPos[1]);
  ctx.shadowBlur = 0;
  ctx.restore();
}

function drawChambers(ctx, chambers, now) {
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  for (const c of chambers) {
    const flashing = c.flashing(now);
    const level = flashing ? LIGHT.LOCKED : LIGHT.ARMED;
    ctx.save();
    if (flashing) {
      ctx.shadowColor = PALETTE.gold;
      ctx.shadowBlur = LIGHT_GLOW[level];
    }
    ctx.fillStyle = LIGHT_FILL[level];
    ctx.strokeStyle = LIGHT_EDGE[level];
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    // Gear teeth ring inside the chamber, with a solid backing behind the
    // label so the teeth never strike through the letters.
    drawGear(ctx, c.x, c.y, c.r * 0.62, 8, c.hits * 0.5, flashing ? '#7a5a12' : '#3a3226', flashing ? PALETTE.gold : PALETTE.brassDark);
    ctx.fillStyle = LIGHT_FILL[level];
    ctx.beginPath();
    ctx.roundRect(c.x - 29, c.y - 11, 58, 22, 4);
    ctx.fill();
    ctx.fillStyle = flashing ? PALETTE.ink : '#f4e8c8';
    ctx.font = FONT_LABEL_BIG;
    ctx.textAlign = 'center';
    ctx.fillText('GEAR', c.x, c.y + 6);
  }
  ctx.restore();
}

function drawHoursBank(ctx, targets) {
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  // Brass rack behind the targets.
  ctx.fillStyle = '#241c10';
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  const x0 = HOURS_BANK.x0 - 8;
  const w = (HOURS_BANK.w + HOURS_BANK.gap) * 5 - HOURS_BANK.gap + 16;
  ctx.fillRect(x0, HOURS_BANK.y - HOURS_BANK.h / 2 - 8, w, HOURS_BANK.h + 16);
  ctx.strokeRect(x0, HOURS_BANK.y - HOURS_BANK.h / 2 - 8, w, HOURS_BANK.h + 16);
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = FONT_LABEL;
  ctx.textAlign = 'center';
  ctx.fillText('H O U R S', 380, HOURS_BANK.y - HOURS_BANK.h / 2 - 16);
  for (const t of targets) {
    const y = t.drawY();
    const lit = !t.down;
    ctx.save();
    if (lit) {
      ctx.shadowColor = PALETTE.gold;
      ctx.shadowBlur = 8;
    }
    ctx.fillStyle = lit ? PALETTE.goldHot : '#2c2620';
    ctx.strokeStyle = lit ? PALETTE.brassBright : PALETTE.ironEdge;
    ctx.lineWidth = 2;
    ctx.fillRect(t.x - t.w / 2, y - t.h / 2, t.w, t.h);
    ctx.strokeRect(t.x - t.w / 2, y - t.h / 2, t.w, t.h);
    ctx.restore();
    ctx.fillStyle = lit ? PALETTE.ink : '#5a5142';
    ctx.font = '800 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.letter, t.x, y + 12);
    if (t.down) {
      ctx.strokeStyle = '#5a5142';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(t.x - 18, y);
      ctx.lineTo(t.x + 18, y);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPendulum(ctx, pendulum) {
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  // Label above the mount, clear of the HOURS rack and the escapement lane.
  ctx.fillStyle = '#bfae7e';
  ctx.font = FONT_TINY;
  ctx.textAlign = 'center';
  ctx.fillText('PENDULUM', PENDULUM.pivotX, PENDULUM.mountY - 16);
  // Visible mount + shadow that grounds the pendulum.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(PENDULUM.pivotX - 26, PENDULUM.mountY - 8, 52, 14);
  ctx.fillStyle = PALETTE.brassBright;
  for (const rx of [-20, 0, 20]) {
    ctx.beginPath();
    ctx.arc(PENDULUM.pivotX + rx, PENDULUM.mountY - 1, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tip = pendulum.tip();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(tip.x + 4, tip.y + 5, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(PENDULUM.pivotX, PENDULUM.mountY);
  ctx.lineTo(tip.x, tip.y);
  ctx.stroke();
  ctx.fillStyle = PALETTE.gold;
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(tip.x, tip.y, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTourStations(ctx, tour) {
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  TOUR_STATIONS.forEach((st, i) => {
    const done = tour.done.has(st.id);
    const current = tour.current === st.id;
    const level = done ? LIGHT.LOCKED : current ? LIGHT.ARMED : LIGHT.OFF;
    ctx.save();
    if (level > LIGHT.OFF) {
      ctx.shadowColor = PALETTE.gold;
      ctx.shadowBlur = LIGHT_GLOW[level];
    }
    ctx.fillStyle = LIGHT_FILL[level];
    ctx.strokeStyle = LIGHT_EDGE[level];
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(st.x, st.y, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = done ? PALETTE.ink : '#f4e8c8';
    ctx.font = '800 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), st.x, st.y + 5);
    // Full station name beside the insert, never clipped.
    ctx.fillStyle = level === LIGHT.OFF ? '#6b5d43' : '#f4e8c8';
    ctx.font = FONT_SMALL;
    ctx.textAlign = st.x < 380 ? 'left' : 'right';
    ctx.fillText(st.name, st.x < 380 ? st.x + 24 : st.x - 24, st.y + 4);
  });
  ctx.restore();
}

function drawBanner(ctx, complication) {
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  // The GRAND COMPLICATION banner sits BELOW the gear chambers and ABOVE the
  // HOURS bank — it never overlaps either.
  const bx = 380;
  const by = 466;
  const bw = 430;
  const bh = 36;
  const level = complication.active ? LIGHT.JACKPOT : complication.gears >= 1 ? LIGHT.ARMED : LIGHT.OFF;
  ctx.save();
  if (level > LIGHT.OFF) {
    ctx.shadowColor = PALETTE.gold;
    ctx.shadowBlur = LIGHT_GLOW[level];
  }
  ctx.fillStyle = '#3a2a08';
  ctx.strokeStyle = LIGHT_EDGE[level];
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx - bw / 2, by - bh / 2, bw, bh, 6);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = LIGHT_FILL[level];
  ctx.font = FONT_LABEL_BIG;
  ctx.textAlign = 'center';
  const sub = complication.active ? '  ·  MULTIBALL!' : `  ·  GEAR ${complication.gears}/3`;
  ctx.fillText(`GRAND COMPLICATION${sub}`, bx, by + 6);
  ctx.restore();
}

function drawSlingshots(ctx) {
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  for (const s of SLINGSHOTS) {
    ctx.fillStyle = '#2a2118';
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.face[0][0], s.face[0][1]);
    for (let i = 1; i < s.face.length; i++) ctx.lineTo(s.face[i][0], s.face[i][1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lit kick face: the edge that reads as a physical object with depth.
    ctx.strokeStyle = PALETTE.goldHot;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(s.kick[0][0], s.kick[0][1]);
    ctx.lineTo(s.kick[1][0], s.kick[1][1]);
    ctx.stroke();
    // Under-edge shadow for depth.
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(s.face[2][0], s.face[2][1]);
    ctx.lineTo(s.face[3][0], s.face[3][1]);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFlipperShape(ctx, flipper) {
  const tip = flipper.tip();
  const dx = tip.x - flipper.pivot.x;
  const dy = tip.y - flipper.pivot.y;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const r = 11;
  ctx.save();
  // Darker under-edge on the lower face for volume.
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.beginPath();
  ctx.arc(flipper.pivot.x, flipper.pivot.y + 2, r, 0, Math.PI * 2);
  ctx.arc(tip.x, tip.y + 2, r * 0.85, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(flipper.pivot.x + nx * r, flipper.pivot.y + ny * r);
  ctx.lineTo(tip.x + nx * r * 0.85, tip.y + ny * r * 0.85);
  ctx.arc(tip.x, tip.y, r * 0.85, Math.atan2(ny, nx), Math.atan2(-ny, -nx));
  ctx.lineTo(flipper.pivot.x - nx * r, flipper.pivot.y - ny * r);
  ctx.arc(flipper.pivot.x, flipper.pivot.y, r, Math.atan2(-ny, -nx), Math.atan2(ny, nx));
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.goldHot;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = PALETTE.goldCore;
  ctx.beginPath();
  ctx.arc(flipper.pivot.x, flipper.pivot.y, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlungerLane(ctx, plunger) {
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  // Skill-shot band on the lane: 65–70% charge.
  ctx.fillStyle = plunger.skillBandLit() ? PALETTE.goldHot : '#3a3226';
  ctx.fillRect(PLUNGER_LANE.x0 + 6, 300, 8, 90);
  ctx.fillStyle = '#bfae7e';
  ctx.font = FONT_TINY;
  ctx.textAlign = 'center';
  ctx.save();
  ctx.translate(PLUNGER_LANE.x0 + 10, 345);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('SKILL SHOT 25,000', 0, 0);
  ctx.restore();
  // Plunger: brass rod + spring zigzag, compressed by charge.
  const compression = (plunger.charge / 100) * PLUNGER.travel;
  const py = PLUNGER.restY + compression;
  ctx.strokeStyle = PALETTE.brassBright;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(PLUNGER.x, py - 26);
  ctx.lineTo(PLUNGER.x, py + 10);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  let zx = PLUNGER.x - 8;
  ctx.moveTo(zx, py + 10);
  for (let i = 0; i < 5; i++) {
    zx = PLUNGER.x + (i % 2 === 0 ? 8 : -8);
    ctx.lineTo(zx, py + 14 + i * 5);
  }
  ctx.stroke();
  // Power meter beside the lane.
  ctx.fillStyle = '#1c1710';
  ctx.fillRect(PLUNGER_LANE.x0 + 2, 1000, 12, 110);
  ctx.fillStyle = plunger.skillBandLit() ? PALETTE.goldHot : PALETTE.brass;
  const mh = (plunger.charge / 100) * 110;
  ctx.fillRect(PLUNGER_LANE.x0 + 2, 1110 - mh, 12, mh);
  ctx.fillStyle = '#bfae7e';
  ctx.font = FONT_TINY;
  ctx.fillText('POWER', PLUNGER_LANE.x0 + 8, 1130);
  ctx.restore();
}

function drawBallShape(ctx, ball) {
  // Shadow displaced 3–4 px down-right, kept subtle.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 3, ball.y + 4, ball.r * 0.95, ball.r * 0.7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Motion trail: fading ghosts along the curved path.
  for (let i = ball.trail.length - 1; i >= 1; i--) {
    const p = ball.trail[i];
    const a = 0.42 * (1 - i / ball.trail.length);
    ctx.fillStyle = `rgba(255, 215, 106, ${a.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, ball.r * (0.55 + 0.25 * (1 - i / ball.trail.length)), 0, Math.PI * 2);
    ctx.fill();
  }
  // Warm halo, then the near-white-gold core: the brightest object on the table.
  const halo = ctx.createRadialGradient(ball.x, ball.y, ball.r * 0.4, ball.x, ball.y, BALL_LIGHT.haloRadius);
  halo.addColorStop(0, BALL_LIGHT.halo);
  halo.addColorStop(1, 'rgba(255, 215, 106, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, BALL_LIGHT.haloRadius, 0, Math.PI * 2);
  ctx.fill();
  const core = ctx.createRadialGradient(ball.x - 3, ball.y - 3, 1, ball.x, ball.y, ball.r);
  core.addColorStop(0, BALL_LIGHT.core);
  core.addColorStop(0.55, BALL_LIGHT.mid);
  core.addColorStop(1, BALL_LIGHT.rim);
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 251, 232, 0.9)';
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawPopups(ctx, popups, now) {
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  for (const p of popups) {
    const alpha = p.alpha !== undefined ? p.alpha : Math.max(0, Math.min(1, (p.until - now) / 600));
    if (alpha <= 0) continue;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fffbe8';
    ctx.font = '800 22px "Arial Black", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.shadowColor = PALETTE.gold;
    ctx.shadowBlur = 12;
    ctx.fillText(p.text, p.x, p.y);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawForeground(ctx) {
  ctx.save();
  // Brass table edge in front of the lowest playfield elements.
  ctx.strokeStyle = 'rgba(232, 182, 76, 0.85)';
  ctx.lineWidth = 6;
  ctx.strokeRect(TABLE_OX + 2, TABLE_OY + 2, TABLE_W - 4, TABLE_H - 4);
  // Glow spill along the bottom edge.
  const spill = ctx.createLinearGradient(0, 1180, 0, 1280);
  spill.addColorStop(0, 'rgba(255, 215, 106, 0.10)');
  spill.addColorStop(1, 'rgba(255, 215, 106, 0)');
  ctx.fillStyle = spill;
  ctx.fillRect(0, 1180, 900, 100);
  // Glass reflection: one soft diagonal streak, low alpha.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
  ctx.beginPath();
  ctx.moveTo(120, 80);
  ctx.lineTo(320, 80);
  ctx.lineTo(620, 1240);
  ctx.lineTo(420, 1240);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawAimGuide(ctx, guide) {
  if (!guide) return;
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  ctx.strokeStyle = 'rgba(255, 243, 196, 0.75)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 7]);
  ctx.beginPath();
  ctx.moveTo(guide.x1, guide.y1);
  ctx.lineTo(guide.x2, guide.y2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

// Master render: state -> one frame. Layer order is the depth story.
export function render(ctx, s) {
  const now = s.now;
  ctx.fillStyle = PALETTE.navyDeep;
  ctx.fillRect(0, 0, 900, 1280);
  drawStarChart(ctx);
  drawPlayfieldBase(ctx);
  drawDecor(ctx);
  drawOrrery(ctx);
  drawRampLane(ctx, RAMPS.ORBIT, s.orbitLit, 'ORBIT', [140, 306]);
  drawRampLane(ctx, RAMPS.ESCAPEMENT, s.escapementLit, 'ESCAPEMENT', [240, 724]);
  drawChambers(ctx, s.chambers, now);
  drawBanner(ctx, s.complication);
  drawHoursBank(ctx, s.hours);
  drawTourStations(ctx, s.tour);
  drawPendulum(ctx, s.pendulum);
  drawSlingshots(ctx);
  drawPlungerLane(ctx, s.plunger);
  drawAimGuide(ctx, s.aimGuide);
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  drawFlipperShape(ctx, s.flippers.left);
  drawFlipperShape(ctx, s.flippers.right);
  ctx.restore();
  ctx.save();
  ctx.translate(TABLE_OX, TABLE_OY);
  for (const b of s.balls) {
    if (b.alive) drawBallShape(ctx, b);
  }
  ctx.restore();
  drawPopups(ctx, s.popups, now);
  drawForeground(ctx);
}
