// safety.js — the survival systems: SECOND WIND (ball save) and
// MISALIGNMENT (nudge/tilt). A ball that drains inside the save window is
// re-served with a visible countdown; a ball kept alive by skill is the
// proof the table rewards control. Nudge is a managed resource: three hard
// nudges and the table tilts, flippers dead until the ball drains.

export const BALL_SAVE_MS = 8000;
export const BALL_SAVE_SECONDS = 8;
export const TILT_WARNING_LIMIT = 3;

export class SecondWind {
  constructor() {
    this.active = false;
    this.leftMs = 0;
  }

  // Arm the save at launch and after every re-serve.
  arm() {
    this.active = true;
    this.leftMs = BALL_SAVE_MS;
  }

  update(dt) {
    if (!this.active) return;
    this.leftMs -= dt * 1000;
    if (this.leftMs <= 0) {
      this.active = false;
      this.leftMs = 0;
    }
  }

  // A drain inside the window is saved, not lost.
  onDrain() {
    if (!this.active) return false;
    this.active = false;
    this.leftMs = 0;
    return true;
  }

  secondsLeft() {
    return Math.max(0, Math.ceil(this.leftMs / 1000));
  }
}

export class Misalignment {
  constructor() {
    this.warnings = 0;
    this.tilted = false;
    this.cooldownMs = 0;
  }

  // A nudge: small impulse, one warning if it was hard. Three warnings tilt.
  nudge(hard) {
    if (this.tilted) return 'tilted';
    if (this.cooldownMs > 0) return 'cooldown';
    this.cooldownMs = 350;
    if (hard) {
      this.warnings += 1;
      if (this.warnings >= TILT_WARNING_LIMIT) {
        this.tilted = true;
        return 'tilt';
      }
      return 'warning';
    }
    return 'nudge';
  }

  update(dt) {
    if (this.cooldownMs > 0) this.cooldownMs -= dt * 1000;
  }

  // The tilt clears when the ball drains.
  clearOnDrain() {
    this.tilted = false;
    this.warnings = 0;
  }

  label() {
    if (this.tilted) return 'TILT';
    return `MISALIGNMENT ${this.warnings}/${TILT_WARNING_LIMIT}`;
  }
}
