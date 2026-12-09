// spinner.js — the PENDULUM spinner: a swinging brass pendulum on a visible
// mount with a shadow that grounds it, never a floating capsule. A ball
// striking the arm spins it; each full swing pays, and the swing decays
// physically instead of snapping back.

export const PENDULUM_SPIN_VALUE = 1000;
export const PENDULUM_MAX_SWING = 1.1; // radians either side of vertical

export class Pendulum {
  constructor(def) {
    this.pivotX = def.pivotX;
    this.pivotY = def.pivotY;
    this.armLen = def.armLen;
    this.angle = 0; // 0 = hanging straight down
    this.angularVel = 0;
    this.swings = 0;
  }

  tip() {
    return {
      x: this.pivotX + Math.sin(this.angle) * this.armLen,
      y: this.pivotY + Math.cos(this.angle) * this.armLen,
    };
  }

  // A strike at the arm: the ball's sideways speed becomes swing.
  strike(ballVx) {
    this.angularVel += Math.max(-6, Math.min(6, ballVx / 220));
    this.swings += 1;
    return PENDULUM_SPIN_VALUE;
  }

  update(dt) {
    // Pendulum physics: gravity restores, friction decays.
    const accel = -(9.8 / (this.armLen / 40)) * Math.sin(this.angle);
    this.angularVel += accel * dt;
    this.angularVel *= 1 - 0.6 * dt;
    this.angle += this.angularVel * dt;
    if (this.angle > PENDULUM_MAX_SWING) {
      this.angle = PENDULUM_MAX_SWING;
      this.angularVel *= -0.4;
    }
    if (this.angle < -PENDULUM_MAX_SWING) {
      this.angle = -PENDULUM_MAX_SWING;
      this.angularVel *= -0.4;
    }
  }
}
