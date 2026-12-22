import { describe, expect, it } from "vitest";

import {
  blockDepth,
  dayUrl,
  depthTone,
  describeDay,
  referenceCount,
  TOWER_CAPACITY,
  towerDays,
  towerStats,
} from "@/lib/commit-tower";
import type { TowerDay } from "@/lib/commit-tower";

const days = (counts: number[], start = "2026-01-01"): TowerDay[] =>
  towerDays({ counts, start, total: 0 });

describe("towerDays", () => {
  it("dates each count from the calendar start", () => {
    expect(days([1, 0, 3], "2026-02-27")).toEqual([
      { count: 1, date: "2026-02-27" },
      { count: 0, date: "2026-02-28" },
      { count: 3, date: "2026-03-01" },
    ]);
  });

  it("keeps the most recent days when the calendar outgrows the tower", () => {
    const counts = Array.from({ length: TOWER_CAPACITY + 2 }, (_, i) => i);
    const result = days(counts, "2025-12-01");
    expect(result).toHaveLength(TOWER_CAPACITY);
    expect(result[0]).toEqual({ count: 2, date: "2025-12-03" });
    expect(result.at(-1)?.count).toBe(TOWER_CAPACITY + 1);
  });
});

describe("block scale", () => {
  // A heavy year: most days around a dozen, a few in the hundreds.
  const heavy = days([
    ...Array.from({ length: 95 }, (_, i) => 8 + (i % 10)),
    0,
    120,
    180,
    245,
    60,
  ]);

  it("ignores outliers when choosing the full-depth count", () => {
    const reference = referenceCount(heavy);
    expect(reference).toBeGreaterThanOrEqual(17);
    expect(reference).toBeLessThan(120);
  });

  it("keeps ordinary days readable next to record days", () => {
    const reference = referenceCount(heavy);
    expect(blockDepth(0, reference)).toBe(0);
    expect(blockDepth(12, reference)).toBeGreaterThan(0.5);
    expect(blockDepth(1, reference)).toBeLessThan(blockDepth(12, reference));
    expect(blockDepth(245, reference)).toBe(1);
  });

  it("does not inflate a quiet year", () => {
    expect(referenceCount(days([0, 1, 0, 1]))).toBe(4);
    expect(blockDepth(1, 4)).toBeLessThan(0.5);
  });

  it("maps counts onto four tones plus empty", () => {
    expect(depthTone(0, 40)).toBe(0);
    expect(depthTone(1, 40)).toBe(1);
    expect(depthTone(40, 40)).toBe(4);
    expect(depthTone(500, 40)).toBe(4);
  });
});

describe("towerStats", () => {
  it("summarises totals, streaks and the busiest day", () => {
    const stats = towerStats(days([2, 3, 0, 1, 9, 4, 0, 5, 6]));
    expect(stats.total).toBe(30);
    expect(stats.activeDays).toBe(7);
    expect(stats.longestStreak).toBe(3);
    expect(stats.currentStreak).toBe(2);
    expect(stats.busiest).toEqual({ count: 9, date: "2026-01-05" });
  });

  it("keeps a streak alive before today's first contribution", () => {
    expect(towerStats(days([0, 4, 5, 0])).currentStreak).toBe(2);
    expect(towerStats(days([4, 0, 0])).currentStreak).toBe(0);
  });

  it("handles an empty year", () => {
    expect(towerStats([])).toEqual({
      activeDays: 0,
      busiest: null,
      currentStreak: 0,
      longestStreak: 0,
      total: 0,
    });
  });
});

describe("day labels", () => {
  it("describes a day without shifting it across time zones", () => {
    expect(describeDay({ count: 1, date: "2026-03-01" })).toBe(
      "Sun, Mar 1 · 1 contribution"
    );
    expect(describeDay({ count: 1245, date: "2026-12-21" })).toBe(
      "Mon, Dec 21 · 1,245 contributions"
    );
  });

  it("links a day to its GitHub overview", () => {
    expect(dayUrl("gwkline", "2026-03-01")).toBe(
      "https://github.com/gwkline?tab=overview&from=2026-03-01&to=2026-03-01"
    );
  });
});
