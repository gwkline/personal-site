import { describe, expect, it } from "vitest";

import { BAYER_4, ditherLevels, ditherMask } from "./dither";

const layerCount = (value: string): number =>
  value.split("gradient(").length - 1;

describe("ditherLevels", () => {
  it("uses every rank of the matrix exactly once", () => {
    expect(BAYER_4.flat().toSorted((a, b) => a - b)).toEqual(
      Array.from({ length: 16 }, (_, index) => index)
    );
  });

  it("lights all sixteen cells at full density, widest first", () => {
    const levels = ditherLevels(1);
    expect(levels).toHaveLength(16);
    expect(levels[0]).toMatchObject({ column: 0, row: 0 });
    const extents = levels.map((level) => level.extent);
    expect(extents).toEqual(extents.toSorted((a, b) => b - a));
    expect(Math.min(...extents)).toBeGreaterThan(0);
  });

  it("drops the cells a lower density can never reach", () => {
    expect(ditherLevels(0.5)).toHaveLength(8);
    expect(ditherLevels(0)).toHaveLength(0);
  });

  it("keeps the 2x2 checker as the first four cells", () => {
    const cells = ditherLevels(0.25).map(({ column, row }) => [column, row]);
    expect(cells).toEqual([
      [0, 0],
      [2, 2],
      [2, 0],
      [0, 2],
    ]);
  });
});

describe("ditherMask", () => {
  it("pairs a region with a tile for every level", () => {
    const mask = ditherMask({ density: 0.5 });
    const expected = ditherLevels(0.5).length * 2;
    expect(layerCount(mask.maskImage)).toBe(expected);
    expect(mask.maskPosition.split(",")).toHaveLength(expected);
    expect(mask.maskComposite.split(",")).toHaveLength(expected);
    expect(mask.maskComposite.startsWith("intersect,add")).toBe(true);
  });

  it("sizes tiles to the block and offsets each to its matrix cell", () => {
    const mask = ditherMask({ block: 4, density: 0.25 });
    expect(mask.maskSize.split(",")[1]).toBe("16px 16px");
    expect(mask.maskPosition.split(",")).toEqual([
      "0 0",
      "0px 0px",
      "0 0",
      "8px 8px",
      "0 0",
      "8px 0px",
      "0 0",
      "0px 8px",
    ]);
  });

  it("builds radial and linear fields from the same thresholds", () => {
    const radial = ditherMask({ from: "85% 0%", reach: 0.5 });
    const linear = ditherMask({ from: "90deg", reach: 0.5, shape: "linear" });
    expect(radial.maskImage).toContain("radial-gradient(circle at 85% 0%");
    expect(linear.maskImage).toContain("linear-gradient(90deg");
    expect(layerCount(radial.maskImage)).toBe(layerCount(linear.maskImage));
  });
});
