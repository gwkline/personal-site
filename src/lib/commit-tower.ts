import { addDays, isoDayToTime } from "../../convex/lib/contributions";
import type { ContributionCalendar } from "../../convex/lib/contributions";

export const TOWER_SEGMENTS = 14;
export const TOWER_LEVELS = 27;
export const TOWER_CAPACITY = TOWER_SEGMENTS * TOWER_LEVELS;

const REFERENCE_PERCENTILE = 0.95;
const MIN_REFERENCE_COUNT = 4;
const SCHEMATIC_TONES = 4;

export interface TowerDay {
  count: number;
  /** ISO `YYYY-MM-DD`. */
  date: string;
}

export interface TowerStats {
  activeDays: number;
  busiest: TowerDay | null;
  currentStreak: number;
  longestStreak: number;
  total: number;
}

/** The most recent days that fit the tower, oldest first (ground floor up). */
export const towerDays = (calendar: ContributionCalendar): TowerDay[] => {
  const skipped = Math.max(0, calendar.counts.length - TOWER_CAPACITY);
  return calendar.counts.slice(skipped).map((count, index) => ({
    count,
    date: addDays(calendar.start, skipped + index),
  }));
};

/**
 * The count that maps to a full-depth block. Daily counts are heavy-tailed (a
 * median near a dozen, single days in the hundreds), so the scale tops out at
 * a high percentile of active days instead of the one busiest day.
 */
export const referenceCount = (days: readonly TowerDay[]): number => {
  const active = days
    .map((day) => day.count)
    .filter((count) => count > 0)
    .toSorted((a, b) => a - b);
  const reference =
    active[Math.floor((active.length - 1) * REFERENCE_PERCENTILE)] ?? 0;
  return Math.max(reference, MIN_REFERENCE_COUNT);
};

/** 0 for an empty day, otherwise a logarithmic 0..1 depth for the block. */
export const blockDepth = (count: number, reference: number): number =>
  count <= 0 ? 0 : Math.min(1, Math.log1p(count) / Math.log1p(reference));

/** 0 for an empty day, otherwise 1..4: the tone a day gets in flat drawings. */
export const depthTone = (count: number, reference: number): number =>
  count <= 0
    ? 0
    : Math.max(1, Math.ceil(blockDepth(count, reference) * SCHEMATIC_TONES));

export const towerStats = (days: readonly TowerDay[]): TowerStats => {
  let activeDays = 0;
  let busiest: TowerDay | null = null;
  let longestStreak = 0;
  let streak = 0;
  let total = 0;
  for (const day of days) {
    total += day.count;
    streak = day.count > 0 ? streak + 1 : 0;
    longestStreak = Math.max(longestStreak, streak);
    if (day.count > 0) {
      activeDays += 1;
    }
    if (day.count > (busiest?.count ?? 0)) {
      busiest = day;
    }
  }
  // Today still counts toward a running streak before the first commit lands.
  const settled = days.at(-1)?.count === 0 ? days.slice(0, -1) : days;
  let currentStreak = 0;
  for (const day of settled.toReversed()) {
    if (day.count === 0) {
      break;
    }
    currentStreak += 1;
  }
  return { activeDays, busiest, currentStreak, longestStreak, total };
};

const DAY_FORMAT = new Intl.DateTimeFormat("en-US", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
  weekday: "short",
});

const COUNT_FORMAT = new Intl.NumberFormat("en-US");

export const formatCount = (count: number): string =>
  COUNT_FORMAT.format(count);

export const formatDay = (date: string): string =>
  DAY_FORMAT.format(isoDayToTime(date));

export const describeDay = ({ count, date }: TowerDay): string =>
  `${formatDay(date)} · ${formatCount(count)} ${count === 1 ? "contribution" : "contributions"}`;

export const dayUrl = (username: string, date: string): string =>
  `https://github.com/${username}?tab=overview&from=${date}&to=${date}`;
