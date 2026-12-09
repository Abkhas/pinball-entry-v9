// ramps.js — the two named ramps, drawn AND named: a label with no drawn
// path scores nothing. ORBIT coils around the orrery and feeds the GRAND
// COMPLICATION jackpot; ESCAPEMENT dives across the mid-table and builds the
// PRECISION multiplier. Each ramp is a gate (enter fast and upward), a ride
// along its spline, and an exit with real velocity — never a teleport.

export const ORBIT_RAMP = { name: 'ORBIT', value: 50000, lock: true };
export const ESCAPEMENT_RAMP = { name: 'ESCAPEMENT', value: 40000, multiplierStep: 1 };

export class RampRide {
  constructor(ramp, def) {
    this.ramp = ramp;
    this.def = def;
    this.t = 0;
  }

  // Position along the ramp's spline at ride time t (0..1).
  position() {
    const pts = this.def.path;
    const n = pts.length - 1;
    const f = Math.min(1, Math.max(0, this.t)) * n;
    const i = Math.min(n - 1, Math.floor(f));
    const u = f - i;
    return {
      x: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u,
      y: pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u,
    };
  }

  done() {
    return this.t >= 1;
  }
}

// A gate hit counts only when the ball is moving up into the ramp — a ball
// drifting past the mouth sideways has not earned the shot.
export function gateEntered(ball, def) {
  const dx = ball.x - def.entry.x;
  const dy = ball.y - def.entry.y;
  const inside = dx * dx + dy * dy < def.entry.r * def.entry.r;
  return inside && ball.vy < -60;
}

export function startRide(ramp, def) {
  return new RampRide(ramp, def);
}
