import { describe, expect, it } from "vitest";

import { getDurableRun, getStepStatus, RUN_LENGTH } from "./durable-run";
import { projectTones } from "./project-tones";
import { exampleMoves, exampleNdcg, getNdcg, getWorth } from "./ranking-lift";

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

const getStatuses = (failing: number, clock: number) => {
  const run = getDurableRun(failing);
  return run.map((_, position) => getStepStatus(run, position, clock));
};

describe("getStepStatus", () => {
  it("keeps finished steps while the failed one retries", () => {
    expect(getStatuses(1, 0)).toEqual(["running", "queued", "queued"]);
    expect(getStatuses(1, 3)).toEqual(["ran", "failed", "queued"]);
    expect(getStatuses(1, 5)).toEqual(["kept", "waiting", "queued"]);
    expect(getStatuses(1, 6)).toEqual(["kept", "retrying", "queued"]);
    expect(getStatuses(1, RUN_LENGTH)).toEqual(["kept", "retried", "ran"]);
  });

  it("keeps nothing when the first step fails and both when the last does", () => {
    expect(getStatuses(0, RUN_LENGTH)).toEqual(["retried", "ran", "ran"]);
    expect(getStatuses(2, RUN_LENGTH)).toEqual(["kept", "kept", "retried"]);
  });
});

describe("getWorth", () => {
  it("scores a relevant result by position and others at nothing", () => {
    const [relevant] = exampleMoves;
    expect(getWorth([relevant]).before).toBeCloseTo(0.63, 2);
    expect(getWorth([relevant]).after).toBe(1);
    expect(getWorth(exampleMoves.filter((move) => !move.relevant))).toEqual({
      after: 0,
      before: 0,
    });
  });
});

describe("projectTones", () => {
  it("draws GovDash in blue and Whop in orange", () => {
    expect(projectTones["govdash-capture-cloud"]).toBe("blue");
    expect(projectTones["whop-backend"]).toBe("orange");
  });
});
