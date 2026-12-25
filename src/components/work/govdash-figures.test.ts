import { describe, expect, it } from "vitest";

import { bandFields } from "./band-drawings";
import { projectTones } from "./project-tones";
import { getWorkBand, parsePeriod } from "./work-bands";
import {
  getHistory,
  getHistoryWindow,
  getReachedStage,
  getStageStatus,
  spineStages,
} from "./workflow-spine";

const today = { month: 12, year: 2026 };

const statuses = (
  reached: number,
  failure?: Parameters<typeof getStageStatus>[2]
) =>
  spineStages.map((_, position) => getStageStatus(position, reached, failure));

describe("getStageStatus", () => {
  it("follows the scroll when nothing is broken", () => {
    expect(statuses(2)).toEqual([
      "done",
      "done",
      "running",
      "queued",
      "queued",
    ]);
    expect(statuses(spineStages.length)).toEqual(spineStages.map(() => "done"));
  });

  it("keeps finished stages and holds later ones while one is broken", () => {
    expect(statuses(4, { phase: "waiting", stage: 2 })).toEqual([
      "kept",
      "kept",
      "waiting",
      "queued",
      "queued",
    ]);
  });

  it("picks the run back up once the broken stage has retried", () => {
    expect(statuses(4, { phase: "recovered", stage: 2 })).toEqual([
      "kept",
      "kept",
      "retried",
      "done",
      "running",
    ]);
  });
});

describe("getHistory", () => {
  it("records the failure, the backoff and the second attempt in order", () => {
    const history = getHistory(3, { phase: "recovered", stage: 1 });
    expect(history.map((event) => event.type)).toEqual([
      "WorkflowStarted",
      "ActivityCompleted",
      "ActivityFailed",
      "TimerStarted",
      "ActivityCompleted",
      "ActivityCompleted",
      "ActivityStarted",
    ]);
    expect(history.map((event) => event.id)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it("never records a finished stage twice", () => {
    const completed = getHistory(4, { phase: "recovered", stage: 3 }).filter(
      (event) => event.type === "ActivityCompleted"
    );
    expect(new Set(completed.map((event) => event.activity)).size).toBe(
      completed.length
    );
  });

  it("keeps an early fault in a short window after the run ends", () => {
    const events = getHistory(spineStages.length, {
      phase: "recovered",
      stage: 0,
    });
    const shown = getHistoryWindow(events, 4).map((event) => event.type);
    expect(shown).toEqual([
      "WorkflowStarted",
      "ActivityFailed",
      "TimerStarted",
      "ActivityCompleted",
    ]);
    expect(
      getHistoryWindow(getHistory(spineStages.length), 4).at(-1)?.type
    ).toBe("WorkflowCompleted");
  });

  it("closes the run after the last stage", () => {
    expect(getHistory(spineStages.length).at(-1)?.type).toBe(
      "WorkflowCompleted"
    );
    expect(
      getHistory(spineStages.length, { phase: "recovered", stage: 2 }).at(-1)
        ?.type
    ).toBe("WorkflowCompleted");
  });

  it("keeps the run open while a stage is running or held", () => {
    const last = spineStages.length - 1;
    expect(getHistory(last).at(-1)?.type).toBe("ActivityStarted");
    expect(
      getHistory(spineStages.length, { phase: "waiting", stage: 2 }).at(-1)
        ?.type
    ).toBe("TimerStarted");
  });
});

describe("getReachedStage", () => {
  it("runs Discover and Ranking beside one stage", () => {
    expect(getReachedStage("Discover")).toBe(getReachedStage("Ranking"));
    expect(getReachedStage("Harness")).toBe(0);
    expect(getReachedStage("Capture")).toBe(spineStages.length);
  });
});

describe("getWorkBand", () => {
  it("reads month, year and open-ended periods", () => {
    expect(parsePeriod("May 2024 – Present", today)).toEqual({
      end: today,
      isCurrent: true,
      start: { month: 5, year: 2024 },
    });
    expect(parsePeriod("2023", today).end).toEqual({ month: 12, year: 2023 });
  });

  it("gives a long current role the tallest band and a year ruler", () => {
    const lead = getWorkBand(
      { highlighted: true, period: "May 2024 – Present", type: "work" },
      today
    );
    const side = getWorkBand(
      { highlighted: false, period: "2023", type: "personal" },
      today
    );
    expect(lead.tier).toBe("lead");
    expect(lead.years).toEqual(["Now", "2025", "2024"]);
    expect(side.tier).toBe("compact");
    expect(side.years).toEqual(["2023"]);
    expect(lead.span).toBeGreaterThan(side.span);
  });
});

describe("project identity", () => {
  it("keeps GovDash blue and Whop orange", () => {
    expect(projectTones["govdash-capture-cloud"]).toBe("blue");
    expect(projectTones["whop-backend"]).toBe("orange");
  });

  it("has a tone and a drawing that stays in range for every project", () => {
    expect(Object.keys(bandFields).toSorted()).toEqual(
      Object.keys(projectTones).toSorted()
    );
    for (const field of Object.values(bandFields)) {
      if (!field) {
        continue;
      }
      for (const point of [0.05, 0.35, 0.65, 0.95]) {
        const light = field(point, 1 - point, 4);
        expect(light).toBeGreaterThanOrEqual(0);
        expect(light).toBeLessThanOrEqual(1);
      }
    }
  });
});
