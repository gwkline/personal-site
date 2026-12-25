import { ArrowUpRight } from "lucide-react";

import {
  dayUrl,
  describeDay,
  formatCount,
  towerStats,
} from "@/lib/commit-tower";
import type { TowerDay } from "@/lib/commit-tower";
import { cn } from "@/lib/utils";

/** Half the browser's own slider thumb, so ours sits exactly over it. */
const THUMB_INSET = "8px";

/** Where each month begins along the rail, as a share of the year. */
const monthMarks = (days: readonly TowerDay[]) => {
  const marks: { date: string; share: number }[] = [];
  for (const [index, { date }] of days.entries()) {
    if (date.endsWith("-01")) {
      marks.push({ date, share: index / Math.max(days.length - 1, 1) });
    }
  }
  return marks;
};

const Ledger = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "font-mono text-micro text-muted-foreground uppercase",
      className
    )}
    data-ball-avoid
    data-testid="tower-ledger"
  >
    {children}
  </div>
);

/**
 * The tower's readable, operable twin: the year's total, and a hairline rail
 * that walks the days by touch or keyboard.
 */
export const TowerLedger = ({
  className,
  days,
  hint = false,
  onSelect,
  selected,
  username,
}: {
  className?: string;
  /** `undefined` while loading, `null` when GitHub could not be read. */
  days: readonly TowerDay[] | null | undefined;
  /** Names what the rail and the ball are for, until either is handled. */
  hint?: boolean;
  onSelect: (index: number) => void;
  selected: number | null;
  username: string;
}) => {
  const last = (days?.length ?? 0) - 1;
  const index = Math.min(selected ?? last, last);
  const day = days?.[index];
  if (!(days && day)) {
    return (
      <Ledger className={className}>
        <p>
          {days === undefined
            ? "Reading the year from GitHub…"
            : "GitHub isn’t responding right now"}
        </p>
      </Ledger>
    );
  }

  const { total } = towerStats(days);
  const progress = index / Math.max(last, 1);
  const position = `calc(${THUMB_INSET} + ${progress} * (100% - 2 * ${THUMB_INSET}))`;

  return (
    <Ledger className={className}>
      <div className="group/scrub relative h-6 rounded-xs outline-ring outline-offset-2 has-focus-visible:outline-2">
        <span
          aria-hidden="true"
          className="absolute inset-x-2 top-1/2 h-px bg-border"
        >
          {monthMarks(days).map((mark) => (
            <span
              className="absolute -top-1 h-1 w-px bg-foreground/30"
              key={mark.date}
              style={{ left: `${(mark.share * 100).toFixed(2)}%` }}
            />
          ))}
        </span>
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-2 h-px bg-foreground/40"
          style={{ width: `calc(${progress} * (100% - 2 * ${THUMB_INSET}))` }}
        />
        <span
          aria-hidden="true"
          className="absolute top-1/2 h-3 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-primary transition-[height] duration-fast group-hover/scrub:h-4 group-active/scrub:h-5"
          style={{ left: position }}
        />
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-1/2 -translate-y-1/2 whitespace-nowrap bg-background px-2 text-muted-foreground transition-opacity duration-slow",
            progress > 0.5 ? "-translate-x-full" : "",
            hint ? "opacity-100" : "opacity-0"
          )}
          style={{
            left: `calc(${position} ${progress > 0.5 ? "-" : "+"} 0.5rem)`,
          }}
        >
          Scrub · throw the ball
        </span>
        <input
          aria-label="Day of the year"
          aria-valuetext={describeDay(day)}
          className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
          max={last}
          min={0}
          onChange={(event) => onSelect(Number(event.target.value))}
          type="range"
          value={index}
        />
      </div>
      <p className="mt-1 flex items-center justify-between gap-3 whitespace-nowrap px-2 tabular-nums">
        <span>
          <span className="text-foreground">{formatCount(total)}</span>{" "}
          <span className="max-sm:hidden">contributions · one block a day</span>
        </span>
        <span className="flex items-center gap-3">
          <span className="text-foreground" data-testid="tower-day">
            {describeDay(day)}
          </span>
          <a
            aria-label={`Open ${describeDay(day)} on GitHub`}
            className="flex shrink-0 items-center gap-0.5 transition-colors hover:text-foreground"
            href={dayUrl(username, day.date)}
            rel="noopener noreferrer"
            target="_blank"
          >
            GitHub
            <ArrowUpRight className="size-3" />
          </a>
        </span>
      </p>
    </Ledger>
  );
};
