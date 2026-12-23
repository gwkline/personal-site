import { describe, expect, it } from "vitest";

import { getDurableRun, RUN_LENGTH } from "./durable-run";
import { exampleMoves, exampleNdcg, getNdcg } from "./ranking-lift";

describe("getNdcg", () => {
  it("is 1 for a perfect order and lower when results sink", () => {
    expect(getNdcg([1, 2, 3])).toBe(1);
    expect(getNdcg([2, 3, 6])).toBeCloseTo(0.698, 3);
  });

  it("draws an example whose lift is close to the measured 40%", () => {
    expect(exampleNdcg.after / exampleNdcg.before - 1).toBeCloseTo(0.4, 1);
  });

  it("gives every example result its own position", () => {
    const positions = [1, 2, 3, 4, 5, 6];
    expect(exampleMoves.map((move) => move.before).toSorted()).toEqual(
      positions
    );
    expect(exampleMoves.map((move) => move.after).toSorted()).toEqual(
      positions
    );
  });
});

describe("getDurableRun", () => {
  it.each([0, 1, 2])("retries only step %i", (failing) => {
    const run = getDurableRun(failing);
    for (const [position, step] of run.entries()) {
      expect(
        step.segments.filter((segment) => segment.kind === "completed")
      ).toHaveLength(1);
      expect(step.segments.some((segment) => segment.kind === "failed")).toBe(
        position === failing
      );
    }
    expect(run.at(-1)?.segments.at(-1)?.end).toBe(RUN_LENGTH);
  });
});
