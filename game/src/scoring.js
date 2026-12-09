// scoring.js — the score economy. PRECISION is the multiplier ladder: it
// climbs on consecutive aimed hits and decays on a whiff or a drain, so
// every shot is worth more than the last while the player stays accurate,
// and a miss costs. Bonus counts down at the end of a ball; the jackpot
// pays 5x on the ORBIT ramp during the GRAND COMPLICATION.

export const PRECISION_MAX = 5;
export const PRECISION_DECAY_ON_DRAIN = 1;
export const JACKPOT_MULTIPLIER = 5;

export class Scoring {
  constructor() {
    this.score = 0;
    this.precision = 1; // PRECISION multiplier, 1..5
    this.aimedStreak = 0;
    this.bonus = 0;
    this.lastAwards = []; // [{label, value}] — the proof line on the HUD
  }

  addScore(base, label) {
    const value = base * this.precision;
    this.score += value;
    this.lastAwards.unshift({ label, value });
    if (this.lastAwards.length > 4) this.lastAwards.pop();
    return value;
  }

  // An aimed hit: the streak grows, and every third aimed hit steps the
  // PRECISION ladder up. A whiff (a shot that hits nothing) resets it.
  aimedHit() {
    this.aimedStreak += 1;
    if (this.aimedStreak % 3 === 0 && this.precision < PRECISION_MAX) {
      this.precision += 1;
    }
  }

  whiff() {
    this.aimedStreak = 0;
    if (this.precision > 1) this.precision -= 1;
  }

  onDrain() {
    this.aimedStreak = 0;
    if (this.precision > PRECISION_DECAY_ON_DRAIN) {
      this.precision = PRECISION_DECAY_ON_DRAIN;
    }
  }

  // End-of-ball bonus: tour + gear + precision parts, summed exactly.
  bonusBreakdown(tourCount, gears) {
    const tour = tourCount * 30000;
    const gear = gears * 30000;
    const precision = (this.precision - 1) * 10000;
    return [
      { label: 'TOUR BONUS', value: tour },
      { label: 'GEAR BONUS', value: gear },
      { label: 'PRECISION BONUS', value: precision },
    ];
  }

  applyBonus(parts) {
    const total = parts.reduce((sum, p) => sum + p.value, 0);
    this.score += total;
    return total;
  }

  format(n) {
    return n.toLocaleString('en-US');
  }
}
