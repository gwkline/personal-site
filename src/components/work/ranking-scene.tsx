import { ArrowRight } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

import {
  exampleMoves,
  exampleNdcg,
  getDiscount,
  getWorth,
} from "./ranking-lift";
import type { RankMove } from "./ranking-lift";
import { Bars, Scene } from "./scene";

const BASELINE_INDEX = 100;
const IMPROVED_INDEX = 140;
const DECIMALS = 2;
const ROW = 44;
const WIDTH = 100;
const HEIGHT = exampleMoves.length * ROW;
const HIT_WIDTH = 22;

const getRowCenter = (rank: number): number => (rank - 0.5) * ROW;

const getPath = ({ after, before }: RankMove): string =>
  `M0 ${getRowCenter(before)}C50 ${getRowCenter(before)} 50 ${getRowCenter(after)} ${WIDTH} ${getRowCenter(after)}`;

const describeMove = (move: RankMove): string => {
  const worth = getWorth([move]);
  const ranks = `${move.title}, rank ${move.before} to ${move.after}`;
  return move.relevant
    ? `${ranks}. Relevant, worth ${worth.before.toFixed(DECIMALS)} before and ${worth.after.toFixed(DECIMALS)} after.`
    : `${ranks}. Not relevant, so worth nothing.`;
};

interface Tracing {
  active: RankMove | null;
  onTrace: (move: RankMove | null) => void;
}

const Dot = ({ isActive, move }: { isActive: boolean; move: RankMove }) => (
  <span
    aria-hidden="true"
    className={cn(
      "size-2.5 shrink-0 rounded-full transition duration-base",
      move.relevant ? "bg-(--tone)" : "bg-fill-4",
      isActive && "scale-140",
      isActive && !move.relevant && "bg-foreground"
    )}
  />
);

const getRowStyle = (move: RankMove, active: RankMove | null): string =>
  cn(
    "flex h-11 w-full items-center gap-2.5 text-sm transition-[color,opacity] duration-base",
    move.relevant || move === active ? "font-medium" : "text-muted-foreground",
    active && move !== active && "opacity-40"
  );

const BeforeColumn = ({ active, onTrace }: Tracing) => (
  <ol aria-hidden="true">
    {exampleMoves
      .toSorted((left, right) => left.before - right.before)
      .map((move) => (
        <li
          className={cn(getRowStyle(move, active), "flex-row-reverse")}
          key={move.before}
          onPointerEnter={() => onTrace(move)}
        >
          <Dot isActive={move === active} move={move} />
          <span className="w-3 text-center">{move.before}</span>
        </li>
      ))}
  </ol>
);

const AfterColumn = ({ active, onTrace }: Tracing) => (
  <ol>
    {exampleMoves
      .toSorted((left, right) => left.after - right.after)
      .map((move) => (
        <li key={move.after}>
          <button
            aria-label={describeMove(move)}
            className={cn(
              getRowStyle(move, active),
              "rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring"
            )}
            onBlur={() => onTrace(null)}
            onClick={() => onTrace(move)}
            onFocus={() => onTrace(move)}
            onPointerEnter={() => onTrace(move)}
            type="button"
          >
            <Dot isActive={move === active} move={move} />
            <span className="w-3 text-center">{move.after}</span>
            <span className="ml-auto font-normal text-muted-foreground">
              {(move.relevant ? getDiscount(move.after) : 0).toFixed(DECIMALS)}
            </span>
          </button>
        </li>
      ))}
  </ol>
);

const Lines = ({ active, onTrace }: Tracing) => (
  <div aria-hidden="true" className="relative">
    <svg
      className="absolute inset-0 size-full"
      fill="none"
      preserveAspectRatio="none"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    >
      {exampleMoves
        .toSorted(
          (left, right) => Number(left.relevant) - Number(right.relevant)
        )
        .map((move) => (
          <g
            className={cn(
              "transition-opacity duration-base",
              active && "opacity-30"
            )}
            key={move.before}
            onPointerEnter={() => onTrace(move)}
          >
            <path
              d={getPath(move)}
              pointerEvents="stroke"
              strokeWidth={HIT_WIDTH}
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={getPath(move)}
              stroke={move.relevant ? "var(--tone)" : "var(--foreground)"}
              strokeOpacity={move.relevant ? 1 : 0.2}
              strokeWidth={move.relevant ? 2.5 : 1.5}
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ))}
    </svg>
    {active ? (
      <svg
        className="pointer-events-none absolute inset-0 size-full transition-[clip-path] duration-slow ease-out [clip-path:inset(0)] starting:[clip-path:inset(0_100%_0_0)]"
        fill="none"
        key={active.before}
        preserveAspectRatio="none"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      >
        <path
          d={getPath(active)}
          stroke={active.relevant ? "var(--tone)" : "var(--foreground)"}
          strokeWidth="4"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    ) : null}
  </div>
);

const Change = ({
  after,
  before,
  label,
}: {
  after: number | string;
  before: number | string;
  label: string;
}) => (
  <p className="flex items-center gap-1.5">
    <span className="text-muted-foreground">{label}</span>
    {before}
    <ArrowRight aria-label="to" className="size-3 text-muted-foreground" />
    {after}
  </p>
);

/** The traced result, or the sum of the relevant ones when none is. */
const Readout = ({ active }: { active: RankMove | null }) => {
  const worth = getWorth(active ? [active] : exampleMoves);
  const delta = worth.after - worth.before;
  return (
    <div
      aria-hidden="true"
      className="mt-5 flex min-h-19 items-center justify-between gap-4 rounded-lg border bg-sunken px-4 py-3 text-sm"
      data-slot="rank-readout"
    >
      <div className="min-w-0">
        <p className="font-medium">
          {active?.title ?? "All three relevant results"}
        </p>
        <div className="mt-1 flex flex-wrap gap-x-5 text-xs">
          {active ? (
            <Change after={active.after} before={active.before} label="Rank" />
          ) : null}
          {active && !active.relevant ? (
            <p className="text-muted-foreground">Not relevant</p>
          ) : (
            <Change
              after={worth.after.toFixed(DECIMALS)}
              before={worth.before.toFixed(DECIMALS)}
              label="Worth"
            />
          )}
        </div>
      </div>
      <p
        className={cn(
          "fade-in-0 slide-in-from-bottom-1 shrink-0 animate-in font-heading font-medium text-2xl duration-base",
          delta > 0 ? "text-(--tone-ink)" : "text-muted-foreground"
        )}
        key={active?.before ?? "all"}
      >
        {delta > 0 ? "+" : ""}
        {delta.toFixed(DECIMALS)}
      </p>
    </div>
  );
};

export const RankingScene = () => {
  const [active, setActive] = useState<RankMove | null>(null);
  return (
    <Scene
      caption={`Point at a result to trace it. nDCG adds up what each relevant result's position is worth, then divides by the best possible order. This example rises from ${exampleNdcg.before.toFixed(DECIMALS)} to ${exampleNdcg.after.toFixed(DECIMALS)}. The index sets Discover's earlier ranking to ${BASELINE_INDEX}; it is not an absolute score.`}
      title="What the ranking lift measures"
    >
      <div className="grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
        <div>
          <div className="grid grid-cols-[2.5rem_minmax(0,1fr)_7rem] text-muted-foreground text-xs">
            <p>Before</p>
            <p className="flex items-center justify-center gap-2">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-(--tone)"
              />
              Relevant
            </p>
            <p className="flex justify-between">
              After <span>Worth</span>
            </p>
          </div>
          <div
            className="mt-3 grid grid-cols-[2.5rem_minmax(0,1fr)_7rem]"
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") {
                setActive(null);
              }
            }}
          >
            <BeforeColumn active={active} onTrace={setActive} />
            <Lines active={active} onTrace={setActive} />
            <AfterColumn active={active} onTrace={setActive} />
          </div>
          <Readout active={active} />
        </div>
        <div className="flex flex-col justify-between gap-8 border-t pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
          <div>
            <p className="text-muted-foreground text-sm">
              Measured on Discover
            </p>
            <p className="mt-3 font-heading font-medium text-6xl text-(--tone-ink) sm:text-7xl">
              ~40%
            </p>
            <p className="mt-3 text-sm">higher nDCG than the earlier ranking</p>
          </div>
          <Bars
            bars={[
              {
                label: "Earlier ranking",
                share: BASELINE_INDEX / IMPROVED_INDEX,
                value: String(BASELINE_INDEX),
              },
              {
                accent: true,
                label: "Improved ranking",
                share: 1,
                value: `~${IMPROVED_INDEX}`,
              },
            ]}
          />
        </div>
      </div>
    </Scene>
  );
};
