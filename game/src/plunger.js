// plunger.js — the plunger and the skill shot. Hold to charge the spring,
// release to launch. The skill-shot band is 65–70% charge: a perfect launch
// pays 25,000 and lights the ORBIT ramp; a weak launch pays 5,000. The
// plunger is a felt moment — spring zigzag, power meter — not a teleport.

export const SKILL_SHOT_PERFECT_MIN = 65;
export const SKILL_SHOT_PERFECT_MAX = 70;
export const SKILL_SHOT_PERFECT = 25000;
export const SKILL_SHOT_GOOD = 10000;
export const SKILL_SHOT_WEAK = 5000;
export const PLUNGER_MAX_VELOCITY = -2100;

export class Plunger {
  constructor() {
    this.charge = 0; // 0..100
    this.charging = false;
    this.launched = false;
  }

  startCharge() {
    this.charging = true;
    this.launched = false;
  }

  update(dt) {
    if (this.charging) {
      // Charge climbs, then oscillates near the top so holding is a risk.
      this.charge += dt * 55;
      if (this.charge > 100) this.charge = 100;
    }
  }

  // Release: returns the launch velocity and the skill-shot award tier.
  release() {
    this.charging = false;
    this.launched = true;
    const power = this.charge / 100;
    const velocity = PLUNGER_MAX_VELOCITY * (0.55 + 0.45 * power);
    let award = SKILL_SHOT_WEAK;
    let tier = 'WEAK';
    if (this.charge >= SKILL_SHOT_PERFECT_MIN && this.charge <= SKILL_SHOT_PERFECT_MAX) {
      award = SKILL_SHOT_PERFECT;
      tier = 'PERFECT';
    } else if (this.charge >= 40) {
      award = SKILL_SHOT_GOOD;
      tier = 'GOOD';
    }
    this.charge = 0;
    return { velocity, award, tier };
  }

  skillBandLit() {
    return this.charging && this.charge >= SKILL_SHOT_PERFECT_MIN && this.charge <= SKILL_SHOT_PERFECT_MAX;
  }
}
