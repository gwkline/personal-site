import { ArrowUpRight } from "lucide-react";

import {
  dayUrl,
  describeDay,
  formatCount,
  towerStats,
} from "@/lib/commit-tower";
import type { TowerDay } from "@/lib/commit-tower";

const Caption = ({ children }: { children: React.ReactNode }) => (
  <figcaption
    className="mt-2 min-h-20 text-muted-foreground text-xs"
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
  const position = `${(index / Math.max(last, 1)) * 100}%`;

  return (
    <Caption>
      <p>
        <span className="font-medium text-foreground tabular-nums">
          {formatCount(total)} contributions
        </span>{" "}
        in the past year, one block per day
      </p>
      <div className="group/scrub relative my-1 h-8 rounded-sm outline-ring outline-offset-2 has-focus-visible:outline-2">
        <span className="absolute inset-x-0 top-1/2 h-px bg-fill-4" />
        <span
          className="absolute top-1/2 left-0 h-px bg-primary"
          style={{ width: position }}
        />
        <span
          className="absolute top-1/2 h-3 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-xs bg-primary transition-[height] duration-fast group-hover/scrub:h-5"
          style={{ left: position }}
        />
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
      <p className="flex items-center justify-between gap-3 tabular-nums">
        <span data-testid="tower-day">{describeDay(day)}</span>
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
