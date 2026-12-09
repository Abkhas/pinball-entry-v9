// multiball.js — the gear locks and the GRAND COMPLICATION. Three GEARS
// lock one at a time (each ORBIT completion seats a gear); the third gear
// casts the complication: 3-ball multiball with the jackpot lit on the ORBIT
// ramp at 5x. The jackpot is a state the player aimed into, never a timer.

export const LOCKS_NEEDED = 3;
export const MULTIBALL_BALLS = 3;
export const GRAND_COMPLICATION_JACKPOT = 250000;
export const MULTIBALL_WINDOW_SECONDS = 20;

export class GrandComplication {
  constructor() {
    this.gears = 0; // gears locked, 0..3
    this.active = false;
    this.jackpotLit = false;
    this.jackpotsCollected = 0;
    this.windowLeft = 0;
  }

  // Seat one gear. The third gear opens the complication.
  lockGear() {
    if (this.active) return 'already';
    if (this.gears >= LOCKS_NEEDED) return 'full';
    this.gears += 1;
    if (this.gears >= LOCKS_NEEDED) {
      this.active = true;
      this.jackpotLit = true;
      this.windowLeft = MULTIBALL_WINDOW_SECONDS;
      return 'complication';
    }
    return 'gear';
  }

  collectJackpot() {
    if (!this.active || !this.jackpotLit) return 0;
    this.jackpotLit = false;
    this.jackpotsCollected += 1;
    return GRAND_COMPLICATION_JACKPOT;
  }

  endMultiball() {
    this.active = false;
    this.jackpotLit = false;
    this.gears = 0;
    this.windowLeft = 0;
  }

  update(dt) {
    if (this.active) {
      this.windowLeft -= dt;
      if (this.windowLeft <= 0) this.endMultiball();
    }
  }

  label() {
    if (this.active) return 'GRAND COMPLICATION';
    return `GEAR ${this.gears}/${LOCKS_NEEDED}`;
  }
}
