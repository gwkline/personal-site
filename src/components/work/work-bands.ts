import type { Project } from "@/lib/projects";

export interface Today {
  /** 1 to 12. */
  month: number;
  year: number;
}

export type BandTier = "compact" | "lead" | "major" | "standard";

export interface WorkBand {
  /** Height in span units: months held, scaled by how much the role weighs. */
  span: number;
  tier: BandTier;
  /** Gutter labels, newest first. One label when the band is compact. */
  years: string[];
}

const MONTHS = [
  "jan",
  "feb",
  "mar",
  "apr",
  "may",
  "jun",
  "jul",
  "aug",
  "sep",
  "oct",
  "nov",
  "dec",
];
const MONTHS_IN_YEAR = 12;
const YEAR = /\d{4}/u;
const MONTH_NAME = /[a-z]{3}/iu;
const PERIOD_BREAK = /\s[–-]\s/u;

/** A full-time role counts in full; side projects and internships do not. */
const SIDE_WEIGHT = 0.35;
const MAX_SPAN = 36;
const LEAD_SPAN = 28;
const MAJOR_SPAN = 18;
const STANDARD_SPAN = 10;

const parseEdge = (
  edge: string,
  today: Today,
  isEnd: boolean
): Today | undefined => {
  if (edge.toLowerCase().includes("present")) {
    return today;
  }
  const [year] = YEAR.exec(edge) ?? [];
  if (!year) {
    return undefined;
  }
  const [name = ""] = MONTH_NAME.exec(edge) ?? [];
  const month = MONTHS.indexOf(name.toLowerCase()) + 1;
  const fallback = isEnd ? MONTHS_IN_YEAR : 1;
  return { month: month || fallback, year: Number(year) };
};

/** Reads "May 2024 – Present", "2022 – 2023" or "2023". */
export const parsePeriod = (
  period: string,
  today: Today
): { end: Today; isCurrent: boolean; start: Today } => {
  const [first = "", last = first] = period.split(PERIOD_BREAK);
  const start = parseEdge(first, today, false) ?? today;
  const end = parseEdge(last, today, true) ?? start;
  return { end, isCurrent: last.toLowerCase().includes("present"), start };
};

const getTier = (span: number): BandTier => {
  if (span >= LEAD_SPAN) {
    return "lead";
  }
  if (span >= MAJOR_SPAN) {
    return "major";
  }
  return span >= STANDARD_SPAN ? "standard" : "compact";
};

export const getWorkBand = (
  project: Pick<Project, "highlighted" | "period" | "type">,
  today: Today
): WorkBand => {
  const { end, isCurrent, start } = parsePeriod(project.period, today);
  const months =
    (end.year - start.year) * MONTHS_IN_YEAR + end.month - start.month + 1;
  const weight =
    project.type === "work" && project.highlighted ? 1 : SIDE_WEIGHT;
  const span = Math.min(MAX_SPAN, Math.max(1, months) * weight);
  const tier = getTier(span);

  const newest = isCurrent ? "Now" : String(end.year);
  if (tier === "compact") {
    const oldest = String(start.year);
    return {
      span,
      tier,
      years: [newest === oldest ? newest : `${oldest} – ${newest}`],
    };
  }
  const years = [newest];
  for (let year = end.year - 1; year >= start.year; year -= 1) {
    years.push(String(year));
  }
  return { span, tier, years };
};
