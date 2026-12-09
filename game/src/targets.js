// targets.js — the H-O-U-R-S drop-target bank: five big high-contrast glyphs
// on a brass rack. A target falls when struck; all five down completes the
// bank, relights it, and pays the bank award. Partial state is the point —
// a bank half-down in a still proves the shots are sequenced, not toggled.

export const HOURS_BANK_VALUE = 75000;
export const HOURS_LETTERS = ['H', 'O', 'U', 'R', 'S'];

export class DropTarget {
  constructor(letter, x, y, w, h) {
    this.letter = letter;
    this.x = x; // centre x
    this.y = y; // centre y
    this.w = w;
    this.h = h;
    this.down = false;
    this.falling = 0; // 0..1 animation, 1 = fully down
  }

  hit() {
    if (this.down) return false;
    this.down = true;
    this.falling = 0.01;
    return true;
  }

  reset() {
    this.down = false;
    this.falling = 0;
  }

  // A fallen target reads as dropped: sunk 10 px, dimmed, glyph struck.
  drawY() {
    return this.y + this.falling * 10;
  }
}

export function makeHoursBank(def) {
  return def.letters.map((letter, i) => {
    const x = def.x0 + def.w / 2 + i * (def.w + def.gap);
    return new DropTarget(letter, x, def.y, def.w, def.h);
  });
}

export function bankDownCount(targets) {
  return targets.filter((t) => t.down).length;
}

export function bankComplete(targets) {
  return targets.length > 0 && targets.every((t) => t.down);
}
