/**
 * One procedural drawing per project, for the Work index. Each is a field
 * of light over the unit square: `u` runs left to right, `v` top to bottom,
 * and the result is 0 (dark) to 1 (solid). The index thresholds the field
 * against the Bayer matrix, the way the commit tower is resolved, so none
 * of these is ever drawn as a line or a fill.
 */
export type BandField = (u: number, v: number, aspect: number) => number;

const clamp = (value: number): number => Math.min(1, Math.max(0, value));

const smoothstep = (from: number, to: number, value: number): number => {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
};

const fract = (value: number): number => value - Math.floor(value);

const HASH_SCALE = 43_758.5453;
const HASH_STEP = 12.9898;
const hash = (seed: number): number =>
  fract(Math.sin(seed * HASH_STEP) * HASH_SCALE);

const RUN_LANES = [
  "Harness",
  "Public API",
  "Delivery",
  "Performance",
  "Discover",
];
const RUN_FAILING_LANE = 2;
const RUN_FIRST_START = 0.24;
const RUN_STRIDE = 0.13;
const RUN_LENGTH = 0.17;
const RUN_RETRY = 0.1;
const RUN_LABEL_GAP = 0.03;

const getRunStart = (lane: number): number =>
  RUN_FIRST_START +
  lane * RUN_STRIDE +
  (lane >= RUN_FAILING_LANE ? RUN_RETRY : 0);

/** Durable run: five steps in a staircase; the third fails, waits, retries. */
const run: BandField = (u, v) => {
  const lanes = RUN_LANES.length;
  const lane = Math.min(lanes - 1, Math.floor(v * lanes));
  const inLane = Math.abs(fract(v * lanes) - 0.5) < 0.24;
  if (!inLane) {
    return 0;
  }
  const start = getRunStart(lane);
  if (u < start - (lane === RUN_FAILING_LANE ? RUN_RETRY : 0)) {
    return 0;
  }
  const along = (u - start) / RUN_LENGTH;
  if (along >= 0 && along <= 1) {
    return 0.45 + 0.55 * along;
  }
  if (lane === RUN_FAILING_LANE && u < start - 0.05) {
    return 0.95;
  }
  return 0.07;
};

export interface BandLabel {
  /** Where the label ends, as a fraction of the drawing's width. */
  end: number;
  text: string;
  /** The label's vertical center, as a fraction of the drawing's height. */
  middle: number;
}

/** Names for the parts of a drawing, set directly on it. */
export const bandLabels: Partial<Record<string, BandLabel[]>> = {
  "govdash-capture-cloud": RUN_LANES.map((text, lane) => ({
    end:
      getRunStart(lane) -
      (lane === RUN_FAILING_LANE ? RUN_RETRY : 0) -
      RUN_LABEL_GAP,
    middle: (lane + 0.5) / RUN_LANES.length,
    text,
  })),
};

/** Response time: a ragged plateau that falls away and stays down. */
const latency: BandField = (u, v) => {
  const level =
    0.86 -
    0.6 * smoothstep(0.38, 0.6, u) +
    0.035 * Math.sin(u * 46) * (1 - smoothstep(0.4, 0.62, u)) +
    0.012 * Math.sin(u * 90);
  const height = 1 - v;
  if (height > level) {
    return 0;
  }
  return 0.14 + 0.86 * (height / level) ** 3;
};

/** Outreach: one source, many sends, each ending in a reply or nothing. */
const outreach: BandField = (u, v, aspect) => {
  const x = u * aspect;
  const y = v - 0.5;
  const radius = Math.hypot(x, y) / aspect;
  const angle = Math.atan2(y, x);
  const spokes = 11;
  const spoke = Math.cos(angle * spokes) ** 10;
  const index = Math.round((angle * spokes) / Math.PI);
  const reach = 0.45 + 0.5 * hash(index + 7);
  if (radius > reach) {
    return 0;
  }
  const tip = smoothstep(reach - 0.05, reach, radius);
  return clamp(spoke * (0.3 + 0.5 * (1 - radius / reach)) + spoke * tip);
};

/** Footage on a plane: a ground grid running to a horizon. */
const plane: BandField = (u, v) => {
  const horizon = 0.22;
  if (v <= horizon) {
    return 0;
  }
  const depth = 1 / (v - horizon);
  const across = Math.abs(fract((u - 0.5) * depth * 1.6) - 0.5);
  const away = Math.abs(fract(depth * 0.9) - 0.5);
  const line = Math.max(
    1 - smoothstep(0.02, 0.07, 0.5 - across),
    1 - smoothstep(0.03, 0.1, 0.5 - away)
  );
  const near = smoothstep(horizon, 1, v);
  return clamp(line * (0.25 + 0.75 * near) + 0.08 * near);
};

/** Plantry: a leaf, lit from its midrib out. */
const leaf: BandField = (u, v, aspect) => {
  const x = (u - 0.55) * aspect;
  const y = v - 0.5;
  const tilt = -0.5;
  const along = (x * Math.cos(tilt) - y * Math.sin(tilt)) / 0.62;
  const off = x * Math.sin(tilt) + y * Math.cos(tilt);
  if (Math.abs(along) >= 1) {
    return 0;
  }
  const half = 0.3 * (1 - along * along) * (1 - 0.25 * along);
  const share = Math.abs(off) / half;
  if (share >= 1) {
    return 0;
  }
  const isMidrib = Math.abs(off) < 0.012;
  const vein = Math.abs(fract(along * 5 + share * 0.9) - 0.5) < 0.06;
  if (isMidrib || vein) {
    return 0.05;
  }
  return 0.3 + 0.7 * (1 - share);
};

/** This site: the commit tower, as a stack of days. */
const tower: BandField = (u, v, aspect) => {
  const floors = 16;
  const floor = Math.floor(v * floors);
  const isGap = fract(v * floors) > 0.78;
  const width = (0.07 + 0.2 * hash(floor + 3)) / Math.max(1, aspect / 3);
  const offset = Math.abs(u - 0.62);
  if (isGap || offset > width) {
    return 0;
  }
  return 0.25 + 0.75 * (1 - v) * (1 - (0.5 * offset) / width);
};

/** Artestian: a test file being written, a line at a time. */
const lines: BandField = (u, v) => {
  const rows = 9;
  const row = Math.floor(v * rows);
  const inRow = Math.abs(fract(v * rows) - 0.5) < 0.2;
  if (!inRow) {
    return 0;
  }
  const indent = 0.3 + 0.06 * Math.floor(hash(row + 11) * 3);
  const length = 0.18 + 0.4 * hash(row + 29);
  if (u < indent || u > indent + length) {
    return 0;
  }
  const isAssertion = row % 3 === 2;
  return isAssertion ? 0.95 : 0.4;
};

/** Full-Stack Skeleton: three layers, stacked. */
const layers: BandField = (u, v, aspect) => {
  let light = 0;
  for (const layer of [0, 1, 2]) {
    const x = Math.abs(u - 0.62) * aspect;
    const y = Math.abs(v - (0.3 + layer * 0.2));
    const inside = x / 1.1 + y / 0.2 < 1;
    if (inside) {
      light = Math.max(light, 0.9 - layer * 0.3 - (x / 1.1) * 0.25);
      break;
    }
  }
  return clamp(light);
};

export const bandFields: Partial<Record<string, BandField>> = {
  artestian: lines,
  "full-stack-skeleton": layers,
  "gorjian-platform": outreach,
  "govdash-capture-cloud": run,
  "personal-site": tower,
  plantry: leaf,
  "pm-ivas": plane,
  "whop-backend": latency,
};
