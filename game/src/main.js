// main.js — ORRERY boot, game loop and input. The live game runs a fixed
// timestep (1/60 s frames, 1/240 s sub-steps) so the ball never tunnels and
// the flippers never feel like mush. ?shot=1..4 renders one staged frame
// for the screenshots; without it, the table plays.

import { Ball, spawnBallAtPlunger } from './ball.js';
import { makeGearChambers } from './bumpers.js';
import { makeFlippers } from './flippers.js';
import { drawApron, drawHud, drawProofScreen, HIGH_SCORES, insertScore, loadScores } from './hud.js';
import { TourOfHours } from './missions.js';
import { GrandComplication } from './multiball.js';
import { FIXED_DT, SUBSTEPS, stepBall } from './physics.js';
import { Plunger } from './plunger.js';
import { ORBIT_RAMP, ESCAPEMENT_RAMP, gateEntered, startRide } from './ramps.js';
import { render } from './render.js';
import { SecondWind, Misalignment } from './safety.js';
import { Scoring } from './scoring.js';
import { stageShot } from './shots.js';
import { Pendulum } from './spinner.js';
import { DRAIN, GEAR_CHAMBERS, HOURS_BANK, OUTLANE_POSTS, RAMPS, collisionSegments } from './table.js';
import { bankComplete, bankDownCount, makeHoursBank } from './targets.js';

export const SAVE_KEY = 'orrery.save.v1';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function liveState() {
  return {
    now: performance.now(),
    score: 0,
    precision: 1,
    ballNumber: 1,
    ballsRemaining: 3,
    tour: new TourOfHours(),
    complication: new GrandComplication(),
    hours: makeHoursBank(HOURS_BANK),
    chambers: makeGearChambers(GEAR_CHAMBERS),
    pendulum: new Pendulum({ pivotX: 380, pivotY: 660, armLen: 60, mountY: 640 }),
    save: new SecondWind(),
    tilt: new Misalignment(),
    plunger: new Plunger(),
    balls: [],
    flippers: makeFlippers(),
    popups: [],
    orbitLit: false,
    escapementLit: false,
    aimGuide: null,
    mode: 'play',
    proof: null,
    scoring: new Scoring(),
    gameOver: false,
    proofUntil: 0,
    aimedSinceLaunch: 0,
    rampCooldown: 0,
    bankCooldown: 0,
  };
}

const SEGMENTS = collisionSegments();

function addPopup(s, x, y, text) {
  s.popups.push({ x, y, text, until: s.now + 900 });
  if (s.popups.length > 6) s.popups.shift();
}

function serveBall(s, atPlunger) {
  const ball = atPlunger ? spawnBallAtPlunger() : new Ball(380, 300);
  ball.vy = 60;
  s.balls.push(ball);
  s.save.arm();
  s.aimedSinceLaunch = 0;
  return ball;
}

function scoreHit(s, base, label, x, y) {
  const value = s.scoring.addScore(base, label);
  s.score = s.scoring.score;
  s.precision = s.scoring.precision;
  addPopup(s, x, y, `+${value.toLocaleString('en-US')}`);
  return value;
}

function onAimedHit(s) {
  s.scoring.aimedHit();
  s.precision = s.scoring.precision;
  s.aimedSinceLaunch += 1;
}

function handleHits(s, ball, hits) {
  for (const hit of hits) {
    if (hit.type === 'wall' && hit.seg.sling) {
      // Brass escapement housing kicks the ball back into play.
      ball.vx += hit.nx * 320;
      ball.vy += hit.ny * 320;
      scoreHit(s, 100, 'SLINGSHOT', ball.x, ball.y - 24);
    } else if (hit.type === 'circle' && hit.circ.id !== undefined) {
      // A GEAR CHAMBER: flash, kick, pay. Chambers feed PRECISION — they
      // never pay best by themselves.
      const chamber = s.chambers[hit.circ.id];
      const base = chamber.hit(s.now, ball, hit.nx, hit.ny);
      scoreHit(s, base, 'GEAR CHAMBER', chamber.x, chamber.y - 44);
    }
  }
}

function checkTargets(s, ball) {
  if (s.bankCooldown > 0) return;
  for (const t of s.hours) {
    if (t.down) continue;
    const dx = Math.abs(ball.x - t.x);
    const dy = Math.abs(ball.y - t.y);
    if (dx < t.w / 2 + ball.r && dy < t.h / 2 + ball.r) {
      t.hit();
      ball.vy = -Math.abs(ball.vy) * 0.5 - 60;
      onAimedHit(s);
      scoreHit(s, 1000, `HOURS ${t.letter}`, t.x, t.y - 44);
      if (bankComplete(s.hours)) {
        const station = s.tour.completeNext();
        scoreHit(s, 75000, 'HOURS BANK', 380, 500);
        if (station) addPopup(s, 380, 530, `${station.name} LIT`);
        s.hours.forEach((target) => target.reset());
        // The ball is still inside the bank: ignore hits briefly so one
        // pass cannot farm the freshly relit targets.
        s.bankCooldown = 0.5;
      }
    }
  }
}

function checkPendulum(s, ball) {
  const tip = s.pendulum.tip();
  const px = s.pendulum.pivotX;
  const py = s.pendulum.pivotY;
  const dx = tip.x - px;
  const dy = tip.y - py;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((ball.x - px) * dx + (ball.y - py) * dy) / len2));
  const cx = px + dx * t;
  const cy = py + dy * t;
  const dist = Math.hypot(ball.x - cx, ball.y - cy);
  if (dist < ball.r + 6 && Math.abs(ball.vx) > 40) {
    const value = s.pendulum.strike(ball.vx);
    ball.vx = -ball.vx * 0.4;
    onAimedHit(s);
    scoreHit(s, value, 'PENDULUM', tip.x, tip.y - 30);
  }
}

function checkRamps(s, ball, dt) {
  if (s.rampCooldown > 0) return;
  if (gateEntered(ball, RAMPS.ORBIT)) {
    ball.onRamp = startRide(ORBIT_RAMP, RAMPS.ORBIT);
    ball.vx = 0;
    ball.vy = 0;
  } else if (gateEntered(ball, RAMPS.ESCAPEMENT)) {
    ball.onRamp = startRide(ESCAPEMENT_RAMP, RAMPS.ESCAPEMENT);
    ball.vx = 0;
    ball.vy = 0;
  }
}

function finishRide(s, ball) {
  const ride = ball.onRamp;
  const def = ride.def;
  ball.onRamp = null;
  ball.x = def.exit.x;
  ball.y = def.exit.y;
  ball.vx = def.exitVel.x;
  ball.vy = def.exitVel.y;
  s.rampCooldown = 0.6;
  if (ride.ramp.name === 'ORBIT') {
    onAimedHit(s);
    scoreHit(s, ORBIT_RAMP.value, 'ORBIT', def.exit.x, def.exit.y - 30);
    s.orbitLit = true;
    const result = s.complication.lockGear();
    if (result === 'complication') {
      // GRAND COMPLICATION: two more balls join the table.
      serveBall(s, false).x = 300;
      serveBall(s, false).x = 460;
      addPopup(s, 380, 600, 'GRAND COMPLICATION!');
    } else {
      addPopup(s, 380, 600, `GEAR ${s.complication.gears}/3`);
    }
  } else {
    onAimedHit(s);
    scoreHit(s, ESCAPEMENT_RAMP.value, 'ESCAPEMENT', def.exit.x, def.exit.y - 30);
    s.escapementLit = true;
  }
}

function onDrain(s, ball) {
  ball.alive = false;
  s.balls = s.balls.filter((b) => b.alive);
  if (s.save.onDrain()) {
    addPopup(s, 380, 900, 'SECOND WIND!');
    serveBall(s, true);
    return;
  }
  if (s.aimedSinceLaunch === 0) s.scoring.whiff();
  s.scoring.onDrain();
  s.precision = s.scoring.precision;
  s.tilt.clearOnDrain();
  if (s.balls.length > 0) return; // Multiball: other balls still live.
  // End of ball: bonus counts down, proof screen shows the arithmetic.
  const parts = s.scoring.bonusBreakdown(s.tour.count(), s.complication.gears);
  const before = s.score;
  const total = s.scoring.applyBonus(parts);
  s.score = s.scoring.score;
  s.mode = 'proof';
  s.proof = { before, parts, total, after: s.score, table: loadScores() };
  s.proofUntil = s.now + 4200;
  s.ballsRemaining -= 1;
  if (s.ballsRemaining <= 0) {
    const { table } = insertScore(loadScores(), 'YOU', s.score);
    s.proof.table = table;
    s.gameOver = true;
  }
}

function update(s, dt) {
  s.now = performance.now();
  s.flippers.left.snap(dt);
  s.flippers.right.snap(dt);
  s.plunger.update(dt);
  s.pendulum.update(dt);
  s.save.update(dt);
  s.tilt.update(dt);
  s.complication.update(dt);
  if (s.rampCooldown > 0) s.rampCooldown -= dt;
  if (s.bankCooldown > 0) s.bankCooldown -= dt;
  s.popups = s.popups.filter((p) => p.until > s.now);

  if (s.mode === 'proof' && s.now > s.proofUntil) {
    s.mode = 'play';
    s.proof = null;
    if (!s.gameOver) {
      s.ballNumber += 1;
      s.tour.reset();
      s.complication.endMultiball();
      s.hours.forEach((t) => t.reset());
      serveBall(s, true);
    }
  }
  if (s.mode !== 'play' || s.gameOver) return;

  const circles = s.chambers.map((c) => ({ x: c.x, y: c.y, r: c.r, id: c.id }));
  for (const post of OUTLANE_POSTS) circles.push({ x: post.x, y: post.y, r: post.r });

  for (const ball of s.balls.slice()) {
    if (!ball.alive) continue;
    if (ball.onRamp) {
      ball.onRamp.t += dt / ball.onRamp.def.rideSeconds;
      const pos = ball.onRamp.position();
      ball.x = pos.x;
      ball.y = pos.y;
      ball.recordTrail();
      if (ball.onRamp.done()) finishRide(s, ball);
      continue;
    }
    const subDt = dt / SUBSTEPS;
    for (let i = 0; i < SUBSTEPS; i++) {
      const hits = stepBall(ball, subDt, SEGMENTS, circles, [s.flippers.left, s.flippers.right]);
      handleHits(s, ball, hits);
    }
    ball.recordTrail();
    // A slow ball in the plunger lane rests on the plunger instead of
    // jittering forever in the pocket at the lane's foot.
    if (ball.x > 705 && ball.y > 1050 && ball.speed() < 120) {
      ball.vx = 0;
      ball.vy = 0;
    }
    checkTargets(s, ball);
    checkPendulum(s, ball);
    checkRamps(s, ball, dt);
    if (ball.y > DRAIN.y) onDrain(s, ball);
  }
}

function drawFrame(s) {
  render(ctx, s);
  drawHud(ctx, s);
  drawApron(ctx, s);
  if (s.mode === 'proof' && s.proof) drawProofScreen(ctx, s, s.proof);
  if (s.gameOver && s.mode === 'play') {
    ctx.save();
    ctx.fillStyle = '#fffbe8';
    ctx.font = '800 30px "Arial Black", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', 450, 132);
    ctx.restore();
  }
  if (statusEl) {
    statusEl.textContent = `ORRERY pinball. Score ${s.score}. Ball ${s.ballNumber} of 3. Precision times ${s.precision}. Tour ${s.tour.count()} of 6. Gears ${s.complication.gears} of 3.`;
  }
}

function bindInput(s) {
  const setFlipper = (side, pressed) => {
    if (s.tilt.tilted) return;
    s.flippers[side].setPressed(pressed);
  };
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'KeyZ' || e.code === 'ArrowLeft') setFlipper('left', true);
    if (e.code === 'Slash' || e.code === 'KeyX' || e.code === 'ArrowRight') setFlipper('right', true);
    if (e.code === 'Space' || e.code === 'ArrowDown') {
      if (s.balls.some((b) => b.x > 700)) s.plunger.startCharge();
    }
    if (e.code === 'KeyA') nudge(s, -1);
    if (e.code === 'KeyD') nudge(s, 1);
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'KeyZ' || e.code === 'ArrowLeft') setFlipper('left', false);
    if (e.code === 'Slash' || e.code === 'KeyX' || e.code === 'ArrowRight') setFlipper('right', false);
    if (e.code === 'Space' || e.code === 'ArrowDown') {
      if (s.plunger.charging) {
        const launch = s.plunger.release();
        const ball = s.balls.find((b) => b.x > 700);
        if (ball) {
          ball.vy = launch.velocity;
          scoreHit(s, launch.award, `SKILL SHOT ${launch.tier}`, 730, 1000);
          if (launch.tier === 'PERFECT') s.orbitLit = true;
        }
      }
    }
  });
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 900;
    if (x < 450) setFlipper('left', true);
    else setFlipper('right', true);
  });
  canvas.addEventListener('pointerup', () => {
    setFlipper('left', false);
    setFlipper('right', false);
  });
}

function nudge(s, dir) {
  const result = s.tilt.nudge(false);
  if (result === 'tilt') return;
  for (const ball of s.balls) ball.vx += dir * 120;
}

function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = Number(params.get('shot') || 0);
  if (shot >= 1 && shot <= 4) {
    // Staged frame for the screenshots: one render, no loop.
    const s = stageShot(shot);
    drawFrame(s);
    document.title = `ORRERY — shot ${shot}`;
    return;
  }
  const s = liveState();
  serveBall(s, true);
  bindInput(s);
  let last = performance.now();
  let acc = 0;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    acc += dt;
    while (acc >= FIXED_DT) {
      update(s, FIXED_DT);
      acc -= FIXED_DT;
    }
    drawFrame(s);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

boot();
