// ball.js — the polished brass-gold sphere. The ball keeps its own motion
// trail (fading ghosts along a curved path, wider gaps = faster ball) and a
// soft shadow displaced 3–4 px down-right, subtle so it never competes with
// the ball itself. The ball is the brightest object on the table in every
// shot: near-white-gold core, warm halo.

export const BALL_TRAIL_LENGTH = 9;
export const BALL_SHADOW_DX = 3;
export const BALL_SHADOW_DY = 4;

export class Ball {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.r = 11;
    this.trail = []; // [{x, y}] newest first
    this.alive = true;
    this.onRamp = null; // ramp ride state {ramp, t} or null
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.trail = [];
    this.alive = true;
    this.onRamp = null;
  }

  recordTrail() {
    this.trail.unshift({ x: this.x, y: this.y });
    if (this.trail.length > BALL_TRAIL_LENGTH) this.trail.pop();
  }

  speed() {
    return Math.hypot(this.vx, this.vy);
  }

  // Cradle: park the ball on a flipper at rest, the way a player stages a shot.
  cradleOn(flipper) {
    const tip = flipper.tip();
    const mid = {
      x: (flipper.pivot.x + tip.x) / 2,
      y: (flipper.pivot.y + tip.y) / 2,
    };
    this.x = mid.x;
    this.y = mid.y - this.r - 2;
    this.vx = 0;
    this.vy = 0;
    this.trail = [];
  }
}

export function spawnBallAtPlunger() {
  // Ball staged in the plunger lane, ready for the skill shot.
  return new Ball(730, 1100);
}

export function spawnBallAtFlipper(flippers) {
  const ball = new Ball(0, 0);
  ball.cradleOn(flippers.right);
  return ball;
}
