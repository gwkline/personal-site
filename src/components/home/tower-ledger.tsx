import { ArrowUpRight } from "lucide-react";
import { useState } from "react";

import {
  blockDepth,
  dayUrl,
  describeDay,
  formatCount,
  referenceCount,
  towerStats,
} from "@/lib/commit-tower";
import type { TowerDay } from "@/lib/commit-tower";
import { cn } from "@/lib/utils";

const DAYS_PER_BAR = 7;
/** Half the browser's own slider thumb, so ours sits exactly over it. */
const THUMB_INSET_PX = 8;
const THUMB_INSET = `${THUMB_INSET_PX}px`;
const MIN_BAR = 0.06;

/** One bar per week, on the tower's own logarithmic scale. */
const weeklyBars = (days: readonly TowerDay[]) => {
  const weeks: TowerDay[] = [];
  for (const [index, day] of days.entries()) {
    if (index % DAYS_PER_BAR === 0) {
      weeks.push({ ...day });
      continue;
    }
    const week = weeks.at(-1);
    if (week) {
      week.count += day.count;
    }
  }
  const reference = referenceCount(weeks);
  return weeks.map(({ count, date }) => ({
    date,
    height: Math.max(MIN_BAR, blockDepth(count, reference) ** 2),
  }));
};

const Caption = ({ children }: { children: React.ReactNode }) => (
  <figcaption
    className="mt-3 min-h-28 text-muted-foreground text-xs"
    data-testid="tower-ledger"
  >
    {children}
  </figcaption>
);

/**
 * The tower's readable, operable twin: the year's total, and a slider that
 * walks the days by touch or keyboard.
 */
export const TowerLedger = ({
  days,
  onSelect,
  selected,
  username,
}: {
  /** `undefined` while loading, `null` when GitHub could not be read. */
  days: readonly TowerDay[] | null | undefined;
  onSelect: (index: number) => void;
  selected: number | null;
  username: string;
}) => {
  const [hoveredWeek, setHoveredWeek] = useState<number | null>(null);
  const last = (days?.length ?? 0) - 1;
  const index = Math.min(selected ?? last, last);
  const day = days?.[index];
  if (!(days && day)) {
    return (
      <Caption>
        <p>
          {days === undefined
            ? "Reading the year from GitHub…"
            : "GitHub is not answering right now, so the tower is waiting for its blocks."}
        </p>
      </Caption>
    );
  }

  const { total } = towerStats(days);
  const bars = weeklyBars(days);
  const progress = index / Math.max(last, 1);
  const selectedWeek = Math.floor(index / DAYS_PER_BAR);
  const position = `calc(${THUMB_INSET} + ${progress} * (100% - 2 * ${THUMB_INSET}))`;

  return (
    <Caption>
      <p>
        <span className="font-medium text-foreground tabular-nums">
          {formatCount(total)} contributions
        </span>{" "}
        in the past year, one block per day
      </p>
      <div className="group/scrub relative mt-3 mb-2 h-12 rounded-sm outline-ring outline-offset-2 has-focus-visible:outline-2">
        <span
          aria-hidden="true"
          className="absolute inset-x-2 top-1 bottom-1 flex items-end gap-0.5"
        >
          {bars.map((bar, week) => (
            <span
              className={cn(
                "flex-1 origin-bottom transition-[background-color,scale] duration-fast",
                week <= selectedWeek ? "bg-muted-foreground/70" : "bg-fill-3",
                week === hoveredWeek && "scale-y-115 bg-foreground",
                week === selectedWeek && "bg-primary"
              )}
              key={bar.date}
              style={{ height: `${(bar.height * 100).toFixed(1)}%` }}
            />
          ))}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-y-0 flex w-5 -translate-x-1/2 items-center justify-center gap-0.5 rounded-md border border-foreground/25 bg-control shadow-raised transition-[scale,border-color] duration-fast group-hover/scrub:border-foreground/50 group-active/scrub:scale-105 group-active/scrub:border-primary"
          style={{ left: position }}
        >
          <span className="h-4 w-0.5 rounded-full bg-primary" />
          <span className="h-4 w-0.5 rounded-full bg-primary" />
        </span>
        <input
          aria-label="Day of the year"
          aria-valuetext={describeDay(day)}
          className="absolute inset-0 size-full cursor-grab active:cursor-grabbing touch-pan-y opacity-0"
          max={last}
          min={0}
          onChange={(event) => onSelect(Number(event.target.value))}
          onPointerLeave={() => setHoveredWeek(null)}
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse") {
              return;
            }
            const bounds = event.currentTarget.getBoundingClientRect();
            const share =
              (event.clientX - bounds.left - THUMB_INSET_PX) /
              (bounds.width - THUMB_INSET_PX * 2);
            setHoveredWeek(
              Math.min(
                bars.length - 1,
                Math.max(0, Math.floor(share * bars.length))
              )
            );
          }}
          type="range"
          value={index}
        />
      </div>
      <p className="flex items-center justify-between gap-3 tabular-nums">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2 rounded-xs bg-primary" />
          <span data-testid="tower-day">{describeDay(day)}</span>
        </span>
        <a
          aria-label={`Open ${describeDay(day)} on GitHub`}
          className="flex shrink-0 items-center gap-1 transition-colors hover:text-foreground"
          href={dayUrl(username, day.date)}
          rel="noopener noreferrer"
          target="_blank"
        >
          GitHub
          <ArrowUpRight className="size-3" />
        </a>
      </p>
    </Caption>
  );
};
