import { ArrowUpRight } from "lucide-react";

import {
  blockDepth,
  dayUrl,
  depthTone,
  describeDay,
  formatCount,
  referenceCount,
} from "@/lib/commit-tower";
import type { TowerDay } from "@/lib/commit-tower";
import { cn } from "@/lib/utils";

const STRIP_HEIGHT = 28;
const BAR_WIDTH = 0.72;
const MIN_BAR = 1.5;

const TONE_CLASSES = [
  "fill-muted-foreground/25",
  "fill-info",
  "fill-primary/70",
  "fill-primary",
  "fill-accent-foreground",
];

const Panel = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "relative z-10 mx-6 mb-8 max-w-sm rounded-2xl border border-primary/25 bg-sunken/70 p-4 shadow-dialog backdrop-blur-md sm:mx-10 sm:mb-10 lg:mx-0 lg:mr-8 lg:mb-12 lg:w-72 lg:shrink-0",
      className
    )}
    data-testid="tower-ledger"
  >
    <p className="font-mono text-accent-foreground/80 text-nano uppercase tracking-eyebrow">
      One block per day · GitHub, last 12 months
    </p>
    {children}
  </div>
);

/**
 * The tower's readable, operable twin: the year's total, an elevation drawing
 * of every day, and a slider that walks the days by touch or keyboard.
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
  if (!days || days.length === 0) {
    return (
      <Panel>
        <p className="mt-2 text-muted-foreground text-sm">
          {days === undefined
            ? "Reading the year from GitHub…"
            : "GitHub is not answering right now, so the tower is waiting for its blocks."}
        </p>
      </Panel>
    );
  }

  const reference = referenceCount(days);
  const index = Math.min(selected ?? days.length - 1, days.length - 1);
  const day = days[index];
  let total = 0;
  for (const { count } of days) {
    total += count;
  }

  return (
    <Panel>
      <p className="mt-2 font-heading text-3xl font-semibold text-foreground">
        {formatCount(total)}{" "}
        <span className="font-sans text-muted-foreground text-sm font-normal tracking-normal">
          contributions
        </span>
      </p>

      <div className="relative mt-3 rounded-md outline-primary outline-offset-4 has-focus-visible:outline-2">
        <svg
          aria-hidden="true"
          className="block h-7 w-full"
          preserveAspectRatio="none"
          viewBox={`0 0 ${days.length} ${STRIP_HEIGHT}`}
        >
          {days.map(({ count, date }, position) => {
            const barHeight =
              MIN_BAR + blockDepth(count, reference) * (STRIP_HEIGHT - MIN_BAR);
            return (
              <rect
                className={
                  position === index
                    ? "fill-foreground"
                    : TONE_CLASSES[depthTone(count, reference)]
                }
                height={position === index ? STRIP_HEIGHT : barHeight}
                key={date}
                width={BAR_WIDTH}
                x={position}
                y={position === index ? 0 : STRIP_HEIGHT - barHeight}
              />
            );
          })}
        </svg>
        <input
          aria-label="Day of the year"
          aria-valuetext={day ? describeDay(day) : undefined}
          className="absolute inset-0 size-full cursor-ew-resize touch-pan-y opacity-0"
          max={days.length - 1}
          min={0}
          onChange={(event) => onSelect(Number(event.target.value))}
          type="range"
          value={index}
        />
      </div>

      {day ? (
        <p className="mt-3 flex items-center justify-between gap-3 font-mono text-accent-foreground text-nano uppercase tracking-tag">
          <span data-testid="tower-day">{describeDay(day)}</span>
          <a
            aria-label={`Open ${describeDay(day)} on GitHub`}
            className="flex shrink-0 items-center gap-1 text-accent-foreground/80 transition-colors hover:text-primary"
            href={dayUrl(username, day.date)}
            rel="noopener noreferrer"
            target="_blank"
          >
            Open
            <ArrowUpRight className="size-3" />
          </a>
        </p>
      ) : null}
      <p className="mt-2 text-muted-foreground/80 text-xs leading-relaxed">
        Hover the tower, or drag the strip, to read a day.
      </p>
    </Panel>
  );
};
