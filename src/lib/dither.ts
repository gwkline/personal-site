/**
 * The site's ordered-dither material as a CSS mask, so any surface can be
 * resolved the way the commit tower is: a field of light thresholded
 * against a Bayer matrix, one decision per block. No canvas and no client
 * script; the mask is layered gradients, so it renders on the server,
 * follows the theme through whatever color sits behind it, and resizes
 * with its box.
 *
 * Each threshold level contributes two mask layers: the region where the
 * field beats that threshold, and a tile lighting only that level's block
 * of the 4x4 matrix. Regions shrink as thresholds rise, so chaining
 * "region intersect (tile add (next region ...))" yields the union of every
 * level's lit blocks.
 */

export const BAYER_4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const;

const MATRIX_SIZE = BAYER_4.length;
const LEVELS = MATRIX_SIZE * MATRIX_SIZE;
const PERCENT = 100;
const DECIMALS = 100;

/** Multiplies the reach; registered in styles.css so it can transition. */
const GAIN = "var(--dither-gain)";

export interface DitherField {
  /** Block edge in CSS pixels. */
  block?: number;
  /**
   * Coverage where the field is strongest, 0 to 1. Below 1 the brightest
   * point is still a pattern, never a solid fill.
   */
  density?: number;
  /**
   * Where the field peaks: a CSS position ("85% 0%") for a radial field,
   * the direction it fades toward ("90deg") for a linear one.
   */
  from?: string;
  /** How far the field carries before it is gone, as a share of the box. */
  reach?: number;
  shape?: "linear" | "radial";
}

export interface DitherLevel {
  column: number;
  /** Share of the reach this level's blocks stay lit for, 0 to 1. */
  extent: number;
  row: number;
}

const round = (value: number): number =>
  Math.round(value * DECIMALS) / DECIMALS;

/** Matrix cells that can light at this density, widest region first. */
export const ditherLevels = (density = 1): DitherLevel[] => {
  const levels: DitherLevel[] = [];
  for (const [row, cells] of BAYER_4.entries()) {
    for (const [column, rank] of cells.entries()) {
      const threshold = (rank + 0.5) / LEVELS;
      if (threshold < density) {
        levels.push({ column, extent: 1 - threshold / density, row });
      }
    }
  }
  return levels.toSorted((a, b) => b.extent - a.extent);
};

export interface DitherMask {
  maskComposite: string;
  maskImage: string;
  maskPosition: string;
  maskRepeat: string;
  maskSize: string;
}

export const ditherMask = ({
  block = 3,
  density = 0.5,
  from,
  reach = 0.4,
  shape = "radial",
}: DitherField = {}): DitherMask => {
  const tile = block * MATRIX_SIZE;
  const cell = `conic-gradient(at ${block}px ${block}px, transparent 270deg, black 0)`;
  const images: string[] = [];
  const positions: string[] = [];
  const sizes: string[] = [];
  const repeats: string[] = [];
  const composites: string[] = [];

  for (const { column, extent, row } of ditherLevels(density)) {
    const stop = `calc(${round(reach * extent * PERCENT)}% * ${GAIN})`;
    images.push(
      shape === "radial"
        ? `radial-gradient(circle at ${from ?? "50% 50%"}, black ${stop}, transparent 0)`
        : `linear-gradient(${from ?? "90deg"}, black ${stop}, transparent 0)`,
      cell
    );
    positions.push("0 0", `${column * block}px ${row * block}px`);
    sizes.push("100% 100%", `${tile}px ${tile}px`);
    repeats.push("no-repeat", "repeat");
    composites.push("intersect", "add");
  }

  return {
    maskComposite: composites.join(","),
    maskImage: images.join(","),
    maskPosition: positions.join(","),
    maskRepeat: repeats.join(","),
    maskSize: sizes.join(","),
  };
};
