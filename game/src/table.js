// table.js — ORRERY table geometry: every wall, lane, ramp path and housing,
// named for the shot it serves. Playfield coordinates: x 0..760, y 0..1160,
// drawn on the canvas with origin (TABLE_OX, TABLE_OY). The dome arch crowns
// the GREAT ORRERY; the plunger lane runs down the right; the drain is the
// open gap between the flipper tips and the two outlane mouths.

export const TABLE_W = 760;
export const TABLE_H = 1160;
export const TABLE_OX = 70;
export const TABLE_OY = 80;
export const CANVAS_W = 900;
export const CANVAS_H = 1280;

// The GREAT ORRERY anchors the dome: sun at the centre, planets on arms.
export const ORRERY = { cx: 380, cy: 200, sunR: 30, rings: [55, 85, 115, 145] };

// Plunger lane: the right-hand channel, walled off from the playfield.
export const PLUNGER_LANE = { x0: 700, x1: 760, topY: 200, wallEndY: 1060 };
export const PLUNGER = { x: 730, restY: 1100, travel: 46 };

// Drain: the open gap between the flipper tips, plus the two outlane mouths.
export const DRAIN = { y: 1152, leftX: 358, rightX: 402 };
export const OUTLANE = {
  left: { x0: 0, x1: 66, mouthY: 1152 },
  right: { x0: 624, x1: 690, mouthY: 1152 },
};

// Flipper pivots and rest/active angles (radians, canvas y-down).
export const FLIPPER = {
  length: 88,
  restAngle: (28 * Math.PI) / 180,
  activeAngle: (-22 * Math.PI) / 180,
  leftPivot: { x: 280, y: 1100 },
  rightPivot: { x: 480, y: 1100 },
};

// Outer boundary: dome arch + side walls, as segments [x1, y1, x2, y2].
export const BOUNDARY_WALLS = [
  // Dome arch, left to right
  [0, 210, 62, 108],
  [62, 108, 152, 48],
  [152, 48, 252, 16],
  [252, 16, 380, 4],
  [380, 4, 508, 16],
  [508, 16, 608, 48],
  [608, 48, 698, 108],
  [698, 108, 760, 210],
  // Left wall down to the outlane guide
  [0, 210, 0, 940],
  [0, 940, 26, 1012],
  [26, 1012, 58, 1062],
  [58, 1062, 96, 1080],
  // Right wall (plunger lane outer wall) down to the lane mouth
  [760, 210, 760, 1060],
  [760, 1060, 730, 1104],
  // Plunger lane divider (inner wall)
  [700, 210, 700, 1060],
  // Inlane guides feeding the flippers: they descend toward the pivots, so
  // a slow ball always rolls onto a flipper instead of pooling in a bowl.
  [96, 1080, 190, 1090],
  [190, 1090, 280, 1100],
  [664, 1080, 570, 1090],
  [570, 1090, 480, 1100],
];

// Outlane divider posts: the pegs the ball can slip past into the outlane.
export const OUTLANE_POSTS = [
  { x: 66, y: 1000, r: 7 },
  { x: 624, y: 1000, r: 7 },
];

// Slingshot housings: brass escapement housings above the flippers, shaped
// with a lit kick face — never plain triangles.
export const SLINGSHOTS = [
  {
    side: 'left',
    face: [[150, 952], [238, 1006], [238, 1044], [150, 1006]],
    kick: [[150, 952], [238, 1006]],
  },
  {
    side: 'right',
    face: [[610, 952], [522, 1006], [522, 1044], [610, 1006]],
    kick: [[610, 952], [522, 1006]],
  },
];

// The ORBIT ramp coils around the orrery like a planet's path; the
// ESCAPEMENT ramp is a gear-track diving across the mid-table. Each ramp is
// a drawn path plus a gameplay gate: enter the gate fast and upward and the
// ball rides the path to the exit.
export const RAMPS = {
  ORBIT: {
    name: 'ORBIT',
    entry: { x: 96, y: 420, r: 26 },
    exit: { x: 648, y: 430 },
    exitVel: { x: 320, y: 260 },
    // Path points coiling around the orrery (drawn lane + ride spline)
    path: [
      [96, 420], [140, 330], [210, 250], [300, 140], [380, 110],
      [470, 140], [560, 250], [620, 320], [648, 430],
    ],
    rideSeconds: 0.85,
  },
  ESCAPEMENT: {
    name: 'ESCAPEMENT',
    entry: { x: 150, y: 820, r: 26 },
    exit: { x: 612, y: 820 },
    exitVel: { x: -300, y: 240 },
    path: [
      [150, 820], [230, 772], [320, 748], [420, 744], [510, 768], [612, 820],
    ],
    rideSeconds: 0.7,
  },
};

// The three GEAR CHAMBERS (pop bumpers) clustered under the orrery.
export const GEAR_CHAMBERS = [
  { id: 0, x: 250, y: 400, r: 32 },
  { id: 1, x: 380, y: 358, r: 32 },
  { id: 2, x: 510, y: 400, r: 32 },
];

// The H-O-U-R-S drop-target bank: five big high-contrast glyphs on a brass rack.
export const HOURS_BANK = {
  y: 560,
  w: 56,
  h: 58,
  gap: 14,
  x0: 212,
  letters: ['H', 'O', 'U', 'R', 'S'],
};

// The PENDULUM spinner: a swinging brass pendulum on a visible mount.
export const PENDULUM = { pivotX: 380, pivotY: 660, armLen: 60, mountY: 640 };

// TOUR OF THE HOURS: six station inserts flanking the HOURS bank.
export const TOUR_STATIONS = [
  { id: 0, name: 'ESCAPEMENT', x: 92, y: 500 },
  { id: 1, name: 'BALANCE', x: 92, y: 580 },
  { id: 2, name: 'CHRONOMETER', x: 92, y: 660 },
  { id: 3, name: 'ASTRARIUM', x: 668, y: 500 },
  { id: 4, name: 'CARILLON', x: 668, y: 580 },
  { id: 5, name: 'REGULATOR', x: 668, y: 660 },
];

// Decorative gear trains that FILL the mid-lower quadrants (visual only —
// drawn beneath play, never collided with). No dark empty regions anywhere.
export const DECOR_GEARS = [
  { x: 140, y: 880, r: 62, teeth: 12 },
  { x: 620, y: 880, r: 62, teeth: 12 },
  { x: 380, y: 990, r: 44, teeth: 10 },
  { x: 226, y: 800, r: 26, teeth: 8 },
  { x: 534, y: 800, r: 26, teeth: 8 },
  { x: 140, y: 700, r: 20, teeth: 8 },
  { x: 620, y: 700, r: 20, teeth: 8 },
];

// Dial faces set into the brass plates (visual only).
export const DECOR_DIALS = [
  { x: 380, y: 880, r: 34 },
  { x: 226, y: 920, r: 24 },
  { x: 534, y: 920, r: 24 },
];

// Segment list the physics step collides the ball against: boundary walls
// plus the two slingshot kick faces.
export function collisionSegments() {
  const segs = BOUNDARY_WALLS.map(([x1, y1, x2, y2]) => ({ x1, y1, x2, y2 }));
  for (const s of SLINGSHOTS) {
    const [[x1, y1], [x2, y2]] = s.kick;
    segs.push({ x1, y1, x2, y2, sling: s.side });
  }
  return segs;
}
