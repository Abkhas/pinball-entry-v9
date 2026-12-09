// shots.js — the four screenshots, one game, one consistent save state.
// Score story (every number sums exactly):
//   shot 1:  95,000 · BALL 1 · PRECISION ×2 · TOUR 2/6 · GEARS 1/3 · H-O down
//   shot 2: 310,000 · BALL 2 · PRECISION ×3 · TOUR 3/6 · GEARS 2/3 · H-O-U down
//            jump +215,000 (popup "+215,000" on screen)
//   shot 3: 520,000 · BALL 2 · PRECISION ×4 · TOUR 4/6 · GEARS 2/3 · H-O-U-R down
//            proof: TOUR 120,000 + GEAR 60,000 + PRECISION 30,000 = 210,000;
//            310,000 + 210,000 = 520,000. High-score table exactly 5 rows,
//            YOU 4th (520,000), chasing 3rd (KEPLER 640,000).
//   shot 4: 980,000 · BALL 3 · PRECISION ×5 · TOUR 6/6 · GEARS 3/3 · H-O-U-R-S
//            GRAND COMPLICATION multiball, jackpot lit on ORBIT at 5x.
//            jump +460,000 = JACKPOT 250,000 + MULTIBALL 210,000 — the
//            biggest jump, on the multiball shot. 520,000 + 460,000 = 980,000.
// Ball count 1 → 2 → 2 → 3. HOURS bank knocks down progressively; TOUR and
// GEARS advance; lights change between cover and multiball shot.

import { Ball } from './ball.js';
import { makeGearChambers } from './bumpers.js';
import { makeFlippers } from './flippers.js';
import { HIGH_SCORES } from './hud.js';
import { TourOfHours } from './missions.js';
import { GrandComplication } from './multiball.js';
import { Pendulum } from './spinner.js';
import { Plunger } from './plunger.js';
import { SecondWind, Misalignment } from './safety.js';
import { GEAR_CHAMBERS, HOURS_BANK } from './table.js';
import { makeHoursBank } from './targets.js';

const NOW = 100000;

function baseState() {
  return {
    now: NOW,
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
  };
}

function setTour(s, count) {
  for (let i = 0; i < count; i++) s.tour.completeNext();
}

function setHoursDown(s, count) {
  s.hours.forEach((t, i) => {
    if (i < count) {
      t.down = true;
      t.falling = 1;
    }
  });
}

function setGears(s, count) {
  s.complication.gears = count;
}

// Shot 1 — the cover: full table, left flipper snapped up, ball just off
// the tip on a curved trail, gear chamber flashing "+250", ORBIT ramp lit,
// GRAND COMPLICATION armed and lit.
function shot1() {
  const s = baseState();
  s.score = 95000;
  s.precision = 2;
  s.ballNumber = 1;
  setTour(s, 2);
  setGears(s, 1);
  setHoursDown(s, 2);
  s.orbitLit = true;
  s.flippers.left.angle = s.flippers.left.activeAngle;
  const ball = new Ball(380, 1048);
  ball.vx = 320;
  ball.vy = -420;
  ball.trail = [
    { x: 368, y: 1068 },
    { x: 354, y: 1090 },
    { x: 338, y: 1112 },
    { x: 324, y: 1130 },
  ];
  s.balls = [ball];
  s.chambers[0].flashUntil = NOW + 100;
  s.chambers[0].hits = 3;
  s.popups = [{ x: 250, y: 348, text: '+250', alpha: 1 }];
  s.pendulum.angle = 0.35;
  return s;
}

// Shot 2 — the aim: ball cradled on the right flipper, plunger compressed
// to 68% (skill band lit), two lit lanes of different values, faint aim
// guide to the lit ESCAPEMENT ramp, SECOND WIND 7s, MISALIGNMENT 1/3.
function shot2() {
  const s = baseState();
  s.score = 310000;
  s.precision = 3;
  s.ballNumber = 2;
  setTour(s, 3);
  setGears(s, 2);
  setHoursDown(s, 3);
  s.orbitLit = true;
  s.escapementLit = true;
  const ball = new Ball(0, 0);
  ball.cradleOn(s.flippers.right);
  s.balls = [ball];
  s.plunger.charge = 68;
  s.plunger.charging = true;
  s.save.arm();
  s.save.leftMs = 7000;
  s.tilt.warnings = 1;
  const tip = s.flippers.right.tip();
  s.aimGuide = { x1: tip.x, y1: tip.y - 12, x2: 150, y2: 820 };
  s.popups = [{ x: 380, y: 452, text: '+215,000', alpha: 1 }];
  s.pendulum.angle = -0.5;
  return s;
}

// Shot 3 — the proof screen: big numbers, bonus arithmetic, high-score
// table exactly five rows. 310,000 + 210,000 = 520,000.
function shot3() {
  const s = baseState();
  s.score = 520000;
  s.precision = 4;
  s.ballNumber = 2;
  setTour(s, 4);
  setGears(s, 2);
  setHoursDown(s, 4);
  s.orbitLit = true;
  s.escapementLit = true;
  const ball = new Ball(0, 0);
  ball.cradleOn(s.flippers.left);
  s.balls = [ball];
  s.mode = 'proof';
  s.proof = {
    before: 310000,
    parts: [
      { label: 'TOUR BONUS', value: 120000 },
      { label: 'GEAR BONUS', value: 60000 },
      { label: 'PRECISION BONUS', value: 30000 },
    ],
    total: 210000,
    after: 520000,
    table: HIGH_SCORES,
  };
  return s;
}

// Shot 4 — the GRAND COMPLICATION: 3-ball multiball, jackpot lit on ORBIT
// at 5x, every station done, every gear locked, HOURS complete. Two balls
// read individually, each with its own trail; one cradled, two in flight.
function shot4() {
  const s = baseState();
  s.score = 980000;
  s.precision = 5;
  s.ballNumber = 3;
  setTour(s, 6);
  setGears(s, 3);
  s.complication.active = true;
  s.complication.jackpotLit = true;
  s.complication.windowLeft = 14;
  setHoursDown(s, 5);
  s.orbitLit = true;
  s.escapementLit = true;
  s.flippers.left.angle = s.flippers.left.activeAngle;
  const flying = new Ball(300, 700);
  flying.vx = -260;
  flying.vy = -380;
  flying.trail = [
    { x: 312, y: 730 },
    { x: 326, y: 762 },
    { x: 342, y: 792 },
  ];
  const cradled = new Ball(0, 0);
  cradled.cradleOn(s.flippers.right);
  const orbit = new Ball(640, 450);
  orbit.vx = 300;
  orbit.vy = -200;
  orbit.trail = [
    { x: 620, y: 470 },
    { x: 600, y: 492 },
    { x: 582, y: 512 },
  ];
  s.balls = [flying, cradled, orbit];
  s.tilt.warnings = 1;
  s.popups = [
    { x: 170, y: 210, text: 'JACKPOT +250,000', alpha: 1 },
    { x: 380, y: 930, text: 'MULTIBALL +210,000', alpha: 1 },
  ];
  s.pendulum.angle = 0.6;
  s.chambers[1].flashUntil = NOW + 100;
  s.chambers[1].hits = 5;
  return s;
}

export function stageShot(n) {
  if (n === 1) return shot1();
  if (n === 2) return shot2();
  if (n === 3) return shot3();
  if (n === 4) return shot4();
  return null;
}
