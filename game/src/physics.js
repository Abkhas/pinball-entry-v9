// physics.js — the sim: fixed-timestep, sub-stepped circle physics.
// A fixed accumulator (1/240 s steps) and swept-style segment collision are
// what keep the ball from tunneling and the flippers from feeling like mush.

export const GRAVITY = 1400;
export const BALL_RADIUS = 11;
export const RESTITUTION = 0.55;
export const WALL_RESTITUTION = 0.42;
export const SUBSTEPS = 4;
export const FIXED_DT = 1 / 240;
export const MAX_SPEED = 2300;
export const AIR_DRAG = 0.12;

// One fixed step for a ball against segments and circles. Returns the list
// of collisions that happened (segment hits, bumper hits) so the game can
// score and flash them.
export function stepBall(ball, dt, segments, circles, flippers) {
  const hits = [];
  ball.vy += GRAVITY * dt;
  // Light air drag keeps terminal speed sane without killing the snap.
  ball.vx *= 1 - AIR_DRAG * dt;
  ball.vy *= 1 - AIR_DRAG * dt;
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  const speed = Math.hypot(ball.vx, ball.vy);
  if (speed > MAX_SPEED) {
    ball.vx = (ball.vx / speed) * MAX_SPEED;
    ball.vy = (ball.vy / speed) * MAX_SPEED;
  }

  for (const s of segments) {
    const hit = collideSegment(ball, s);
    if (hit) hits.push(hit);
  }
  for (const c of circles) {
    const hit = collideCircle(ball, c);
    if (hit) hits.push(hit);
  }
  for (const f of flippers) {
    const hit = collideFlipper(ball, f);
    if (hit) hits.push(hit);
  }
  return hits;
}

// Circle vs line segment: push the ball out along the normal and reflect
// the velocity component into the wall, with restitution.
export function collideSegment(ball, seg) {
  const dx = seg.x2 - seg.x1;
  const dy = seg.y2 - seg.y1;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((ball.x - seg.x1) * dx + (ball.y - seg.y1) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = seg.x1 + dx * t;
  const cy = seg.y1 + dy * t;
  let nx = ball.x - cx;
  let ny = ball.y - cy;
  const dist = Math.hypot(nx, ny);
  if (dist >= BALL_RADIUS || dist === 0) return null;
  nx /= dist;
  ny /= dist;
  ball.x = cx + nx * BALL_RADIUS;
  ball.y = cy + ny * BALL_RADIUS;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + WALL_RESTITUTION) * vn * nx;
    ball.vy -= (1 + WALL_RESTITUTION) * vn * ny;
  }
  return { type: 'wall', seg, nx, ny, speed: -vn };
}

// Circle vs circle (pop bumpers, outlane posts): same push-out + reflect,
// plus the bumper's own kick is applied by the caller.
export function collideCircle(ball, circ) {
  let nx = ball.x - circ.x;
  let ny = ball.y - circ.y;
  const dist = Math.hypot(nx, ny);
  const minDist = BALL_RADIUS + circ.r;
  if (dist >= minDist || dist === 0) return null;
  nx /= dist;
  ny /= dist;
  ball.x = circ.x + nx * minDist;
  ball.y = circ.y + ny * minDist;
  const vn = ball.vx * nx + ball.vy * ny;
  if (vn < 0) {
    ball.vx -= (1 + RESTITUTION) * vn * nx;
    ball.vy -= (1 + RESTITUTION) * vn * ny;
  }
  return { type: 'circle', circ, nx, ny, speed: -vn };
}

// Circle vs flipper: the flipper is a rotating capsule. The collision uses
// the capsule's current segment, then adds the tip's angular velocity so a
// snap actually THROWS the ball instead of teleporting it.
export function collideFlipper(ball, flipper) {
  const tip = flipper.tip();
  const seg = { x1: flipper.pivot.x, y1: flipper.pivot.y, x2: tip.x, y2: tip.y };
  const before = Math.hypot(ball.vx, ball.vy);
  const hit = collideSegment(ball, seg);
  if (!hit) return null;
  // Add the flipper's sweep: tip velocity = angular velocity x radius.
  const r = Math.max(8, Math.hypot(ball.x - flipper.pivot.x, ball.y - flipper.pivot.y));
  const w = flipper.angularVel;
  const tx = -Math.sin(flipper.angle) * w * r;
  const ty = Math.cos(flipper.angle) * w * r;
  // Only the component along the ball's escape direction counts.
  const along = tx * hit.nx + ty * hit.ny;
  if (along > 0) {
    ball.vx += tx * 0.9;
    ball.vy += ty * 0.9;
  }
  return { type: 'flipper', flipper, speed: before, nx: hit.nx, ny: hit.ny };
}

// Point-in-gate test for ramp entries and rollovers.
export function inGate(ball, gate) {
  const dx = ball.x - gate.x;
  const dy = ball.y - gate.y;
  return dx * dx + dy * dy < gate.r * gate.r;
}
