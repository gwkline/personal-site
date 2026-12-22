/**
 * A year of daily GitHub contribution counts: `counts[0]` belongs to `start`
 * (an ISO `YYYY-MM-DD` date) and each following entry to the next day.
 */
export interface ContributionCalendar {
  counts: number[];
  start: string;
  total: number;
}

interface DatedCount {
  count: number;
  date: string;
}

const DAY_MS = 86_400_000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/u;
const DAY_CELL = /<td\b[^>]*\bdata-date="(?<date>\d{4}-\d{2}-\d{2})"[^>]*>/gu;
const CELL_ID = /\bid="(?<id>[^"]+)"/u;
const TOOLTIP =
  /<tool-tip\b[^>]*\bfor="(?<id>[^"]+)"[^>]*>\s*(?<amount>No|[\d,]+) contributions?\b/gu;

export const CONTRIBUTIONS_QUERY = `query ($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        weeks {
          contributionDays {
            contributionCount
            date
          }
        }
      }
    }
  }
}`;

export const isoDayToTime = (date: string): number =>
  Date.parse(`${date}T00:00:00Z`);

export const addDays = (date: string, days: number): string =>
  new Date(isoDayToTime(date) + days * DAY_MS).toISOString().slice(0, 10);

/** Sorts, de-duplicates and fills gaps so the result is one count per day. */
const toCalendar = (entries: DatedCount[]): ContributionCalendar | null => {
  const byDate = new Map<string, number>();
  for (const { count, date } of entries) {
    if (ISO_DATE.test(date) && Number.isFinite(count) && count >= 0) {
      byDate.set(date, Math.round(count));
    }
  }
  const dates = [...byDate.keys()].toSorted();
  const start = dates.at(0);
  const end = dates.at(-1);
  if (!(start && end)) {
    return null;
  }
  const length = Math.round((isoDayToTime(end) - isoDayToTime(start)) / DAY_MS);
  const counts = Array.from(
    { length: length + 1 },
    (_, index) => byDate.get(addDays(start, index)) ?? 0
  );
  let total = 0;
  for (const count of counts) {
    total += count;
  }
  return { counts, start, total };
};

/** Reads the calendar out of `github.com/users/<login>/contributions`. */
export const parseContributionsHtml = (
  html: string
): ContributionCalendar | null => {
  const countsById = new Map<string, number>();
  for (const { groups } of html.matchAll(TOOLTIP)) {
    const { amount, id } = groups ?? {};
    if (id && amount) {
      countsById.set(
        id,
        amount === "No" ? 0 : Number(amount.replaceAll(",", ""))
      );
    }
  }
  const entries: DatedCount[] = [];
  for (const match of html.matchAll(DAY_CELL)) {
    const date = match.groups?.date;
    const id = CELL_ID.exec(match[0])?.groups?.id;
    const count = id ? countsById.get(id) : undefined;
    if (date && count !== undefined) {
      entries.push({ count, date });
    }
  }
  return toCalendar(entries);
};

const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === "object" && value !== null
    ? (value as Record<string, unknown>)
    : {};

const asArray = (value: unknown): unknown[] =>
  Array.isArray(value) ? value : [];

/** Reads the calendar out of a `CONTRIBUTIONS_QUERY` GraphQL response. */
export const parseContributionsGraphql = (
  payload: unknown
): ContributionCalendar | null => {
  const user = asRecord(asRecord(asRecord(payload).data).user);
  const calendar = asRecord(
    asRecord(user.contributionsCollection).contributionCalendar
  );
  const entries: DatedCount[] = [];
  for (const week of asArray(calendar.weeks)) {
    for (const raw of asArray(asRecord(week).contributionDays)) {
      const { contributionCount, date } = asRecord(raw);
      if (typeof date === "string" && typeof contributionCount === "number") {
        entries.push({ count: contributionCount, date });
      }
    }
  }
  return toCalendar(entries);
};
