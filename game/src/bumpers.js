// bumpers.js — the three GEAR CHAMBERS: pop bumpers that flash with score
// popups. A chamber hit is worth 250 at base; PRECISION raises the pay, so
// the chambers feed the multiplier loop instead of paying best by themselves.

export const POP_BUMPER_HITS = 250;
export const GEAR_CHAMBER_KICK = 420;
export const GEAR_CHAMBER_FLASH_MS = 180;

export class GearChamber {
  constructor(def) {
    this.id = def.id;
    this.x = def.x;
    this.y = def.y;
    this.r = def.r;
    this.flashUntil = 0;
    this.hits = 0;
  }

  // A hit: flash the chamber, kick the ball away from the centre, and report
  // the base value. The caller applies PRECISION and the popup.
  hit(now, ball, nx, ny) {
    this.flashUntil = now + GEAR_CHAMBER_FLASH_MS;
    this.hits += 1;
    ball.vx += nx * GEAR_CHAMBER_KICK;
    ball.vy += ny * GEAR_CHAMBER_KICK;
    return POP_BUMPER_HITS;
  }

  flashing(now) {
    return now < this.flashUntil;
  }
}

export function makeGearChambers(defs) {
  return defs.map((d) => new GearChamber(d));
}
