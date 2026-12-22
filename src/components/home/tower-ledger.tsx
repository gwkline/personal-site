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
  "fill-hero-haze/25",
  "fill-hero-blue",
  "fill-hero-glow/70",
  "fill-hero-glow",
  "fill-hero-light",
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
      "relative z-10 mx-6 mb-8 max-w-sm rounded-2xl border border-hero-glow/25 bg-hero-deep/70 p-4 shadow-xl backdrop-blur-md sm:mx-10 sm:mb-10 lg:absolute lg:right-8 lg:bottom-12 lg:m-0 lg:w-72",
      className
    )}
    data-testid="tower-ledger"
  >
    <p className="font-mono text-hero-ember/80 text-pico uppercase tracking-[0.18em]">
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
        <p className="mt-2 text-hero-haze text-sm">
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
      <p className="mt-2 font-heading text-3xl font-semibold tracking-[-0.04em] text-hero-sand">
        {formatCount(total)}{" "}
        <span className="font-sans text-hero-haze text-sm font-normal tracking-normal">
          contributions
        </span>
      </p>

      <div className="relative mt-3 rounded-md outline-hero-glow outline-offset-4 has-focus-visible:outline-2">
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
                    ? "fill-hero-sand"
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
        <p className="mt-3 flex items-center justify-between gap-3 font-mono text-hero-light text-pico uppercase tracking-[0.14em]">
          <span data-testid="tower-day">{describeDay(day)}</span>
          <a
            aria-label={`Open ${describeDay(day)} on GitHub`}
            className="flex shrink-0 items-center gap-1 text-hero-ember/80 transition-colors hover:text-hero-glow"
            href={dayUrl(username, day.date)}
            rel="noopener noreferrer"
            target="_blank"
          >
            Open
            <ArrowUpRight className="size-3" />
          </a>
        </p>
      ) : null}
      <p className="mt-2 text-hero-haze/80 text-xs leading-relaxed">
        Hover the tower, or drag the strip, to read a day.
      </p>
    </Panel>
  );
};
