import { useState } from "react";
import type { PointerEvent } from "react";

import {
  BEFORE_COUNT,
  REQUESTS_PER_SECOND,
  requestPair,
  TRAFFIC,
} from "@/components/home/whop-traffic";
import { cn } from "@/lib/utils";

const BAR_PITCH = 5;
const BAR_WIDTH = 3;
const WIDTH = REQUESTS_PER_SECOND * BAR_PITCH;
const HEIGHT = 100;
/** Chart units per percent of the old average. */
const SCALE = 0.72;
const BASELINE = 100 * SCALE;
/** Half a native slider thumb: its centre stops this far from each end. */
const THUMB_INSET = 8;
/** Past this share of the width, a label sits on the left of its bar. */
const LABEL_FLIP = 0.86;

const barCentre = (index: number) => index * BAR_PITCH + BAR_WIDTH / 2;
const leftOf = (index: number) => `${(barCentre(index) / WIDTH) * 100}%`;

const barTone = (
  index: number,
  pair: ReturnType<typeof requestPair> | null
) => {
  if (index >= BEFORE_COUNT) {
    return pair && pair.after !== index ? "fill-primary/45" : "fill-primary";
  }
  if (!pair) {
    return "fill-foreground/30";
  }
  return pair.before === index ? "fill-foreground" : "fill-foreground/20";
};

/** One request followed from its old response time down to its new one. */
const PairGuide = ({ pair }: { pair: ReturnType<typeof requestPair> }) => {
  const top = HEIGHT - pair.beforeTime * SCALE;
  return (
    <>
      <line
        className="stroke-foreground/70"
        strokeDasharray="2 3"
        vectorEffect="non-scaling-stroke"
        x1={barCentre(pair.before)}
        x2={barCentre(pair.after)}
        y1={top}
        y2={top}
      />
      <line
        className="stroke-primary"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
        x1={barCentre(pair.after)}
        x2={barCentre(pair.after)}
        y1={top}
        y2={HEIGHT - pair.afterTime * SCALE}
      />
    </>
  );
};

const PairLabels = ({ pair }: { pair: ReturnType<typeof requestPair> }) => (
  <>
    <span
      className={cn(
        "absolute mb-1.5 rounded-sm bg-foreground px-1.5 py-0.5 font-medium text-background text-xs tabular-nums",
        pair.before > 5 && "-translate-x-1/2"
      )}
      style={{
        bottom: `${pair.beforeTime * SCALE}%`,
        left: leftOf(pair.before),
      }}
    >
      {pair.beforeTime}
    </span>
    <span
      className={cn(
        "absolute mb-3 rounded-sm bg-primary px-1.5 py-0.5 font-medium text-primary-foreground text-xs tabular-nums",
        pair.after / REQUESTS_PER_SECOND > LABEL_FLIP
          ? "-ml-1.5 -translate-x-full"
          : "ml-1.5"
      )}
      style={{ bottom: `${pair.afterTime * SCALE}%`, left: leftOf(pair.after) }}
    >
      {pair.afterTime}
    </span>
  </>
);

/** A second of traffic, before and after the database work. */
export const WhopScene = () => {
  const [index, setIndex] = useState<number | null>(null);
  const pair = index === null ? null : requestPair(index);

  const scrub = (event: PointerEvent<HTMLInputElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const share =
      (event.clientX - bounds.left - THUMB_INSET) /
      (bounds.width - THUMB_INSET * 2);
    const bar = Math.floor(share * REQUESTS_PER_SECOND);
    setIndex(Math.min(REQUESTS_PER_SECOND - 1, Math.max(0, bar)));
  };

  return (
    <figure className="dark relative isolate flex h-64 flex-col overflow-hidden rounded-t-2xl bg-sunken text-foreground sm:h-88">
      <div className="flex justify-between gap-4 p-5 lg:p-7">
        <p className="text-muted-foreground text-xs">
          Average response,
          <br />
          10 key transactions
        </p>
        <p className="w-1/2">
          <span className="block font-heading font-semibold text-5xl lg:text-7xl">
            −70%
          </span>
          <span className="mt-1 block text-primary text-xs">
            after the database work
          </span>
        </p>
      </div>
      <div className="relative min-h-0 flex-1 outline-ring -outline-offset-2 has-focus-visible:outline-2">
        <div className="absolute inset-x-0 bottom-0 h-full sm:h-[125%]">
          <svg
            aria-hidden="true"
            className="absolute inset-0 size-full"
            preserveAspectRatio="none"
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          >
            {pair ? (
              <PairGuide pair={pair} />
            ) : (
              <line
                className="stroke-foreground/35"
                strokeDasharray="3 4"
                vectorEffect="non-scaling-stroke"
                x1={BEFORE_COUNT * BAR_PITCH}
                x2={WIDTH}
                y1={HEIGHT - BASELINE}
                y2={HEIGHT - BASELINE}
              />
            )}
            {TRAFFIC.map((bar, position) => (
              <rect
                className={cn(
                  "transition-[fill] duration-fast",
                  barTone(position, pair)
                )}
                height={bar.time * SCALE}
                key={position * BAR_PITCH}
                width={BAR_WIDTH}
                x={position * BAR_PITCH}
                y={HEIGHT - bar.time * SCALE}
              />
            ))}
          </svg>
          {pair ? <PairLabels pair={pair} /> : null}
        </div>
        <input
          aria-label="Compare a request before and after the database work"
          aria-valuetext={
            pair
              ? `Before ${pair.beforeTime}, after ${pair.afterTime}, where the old average is 100`
              : "No request picked"
          }
          className="absolute inset-y-0 -left-2 z-10 h-full w-[calc(100%+1rem)] cursor-crosshair touch-pan-y opacity-0"
          max={REQUESTS_PER_SECOND - 1}
          min={0}
          onBlur={() => setIndex(null)}
          onChange={(event) => setIndex(Number(event.target.value))}
          onPointerDown={scrub}
          onPointerLeave={(event) => {
            const isFocused = document.activeElement === event.currentTarget;
            if (event.pointerType === "mouse" && !isFocused) {
              setIndex(null);
            }
          }}
          onPointerMove={scrub}
          type="range"
          value={index ?? 0}
        />
      </div>
      <figcaption className="flex justify-between gap-4 border-t bg-sunken px-5 py-3.5 text-muted-foreground text-xs lg:px-7">
        <span>
          <span className="font-medium text-foreground">7k requests</span> per
          minute
        </span>
        <span>{pair ? "Old average = 100" : "1 second, illustrated"}</span>
      </figcaption>
    </figure>
  );
};
