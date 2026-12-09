// flippers.js — the two flippers. A flipper is a rotating capsule with a
// snap: it swings from rest to active in SNAP_SECONDS, and the physics step
// reads its angular velocity so the strike carries real impulse.

import { FLIPPER } from './table.js';

export const FLIP_TORQUE = 26;
export const SNAP_SECONDS = 0.06;
export const FLIPPER_RADIUS = 11;

export class Flipper {
  constructor(pivot, side, restAngle, activeAngle, length) {
    this.pivot = pivot; // {x, y}
    this.side = side; // 'left' | 'right'
    this.restAngle = restAngle;
    this.activeAngle = activeAngle;
    this.length = length;
    this.angle = restAngle;
    this.angularVel = 0;
    this.pressed = false;
  }

  tip() {
    return {
      x: this.pivot.x + Math.cos(this.angle) * this.length,
      y: this.pivot.y + Math.sin(this.angle) * this.length,
    };
  }

  // Snap toward the pressed angle; ease back to rest on release. The snap
  // is fast on purpose — 0.06 s from rest to strike — so the flipper reads
  // as a strike in a still frame, not a slow lift.
  snap(dt) {
    const target = this.pressed ? this.activeAngle : this.restAngle;
    const prev = this.angle;
    const rate = this.pressed ? 1 / SNAP_SECONDS : 1 / 0.14;
    const maxStep = dt * rate * Math.abs(this.activeAngle - this.restAngle);
    const diff = target - this.angle;
    if (Math.abs(diff) <= maxStep) {
      this.angle = target;
    } else {
      this.angle += Math.sign(diff) * maxStep;
    }
    this.angularVel = (this.angle - prev) / Math.max(dt, 1e-6);
    // Angular velocity only means something while sweeping; at rest it is 0.
    if (this.angle === target) this.angularVel = 0;
  }

  setPressed(pressed) {
    this.pressed = pressed;
  }

  // The flipper at rest, drawn as the brass capsule it is.
  atRest() {
    return Math.abs(this.angle - this.restAngle) < 0.001;
  }
}

export function makeFlippers() {
  return {
    left: new Flipper(FLIPPER.leftPivot, 'left', FLIPPER.restAngle, FLIPPER.activeAngle, FLIPPER.length),
    right: new Flipper(FLIPPER.rightPivot, 'right', Math.PI - FLIPPER.restAngle, Math.PI - FLIPPER.activeAngle, FLIPPER.length),
  };
}
