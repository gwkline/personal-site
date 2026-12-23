import { cn } from "@/lib/utils";

/** 7k requests a minute is about 117 every second: one bar each. */
const REQUESTS_PER_SECOND = 117;
const BEFORE = Math.floor(REQUESTS_PER_SECOND / 2);
const BASELINE = 72;
const REMAINING_SHARE = 0.3;
const BAR_PITCH = 5;
const BAR_WIDTH = 3;
const WIDTH = REQUESTS_PER_SECOND * BAR_PITCH;
const HEIGHT = 100;
/** Repeating offsets that sum to zero, so each side keeps its average. */
const JITTER = [-0.06, 0.09, -0.13, 0.04, 0.17, -0.09, 0.02, -0.15, 0.11];

const BARS = Array.from({ length: REQUESTS_PER_SECOND }, (_, index) => {
  const isAfter = index >= BEFORE;
  const average = isAfter ? BASELINE * REMAINING_SHARE : BASELINE;
  const wobble = JITTER[index % JITTER.length] ?? 0;
  return {
    height: Math.round(average * (1 + wobble) * 10) / 10,
    isAfter,
    x: index * BAR_PITCH,
  };
});

/** A second of traffic, before and after the database work. */
export const WhopScene = () => (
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
        <span className="mt-1 block text-info text-xs">
          after the database work
        </span>
      </p>
    </div>
    <div className="relative min-h-0 flex-1">
      <svg
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-full w-full sm:h-[125%]"
        preserveAspectRatio="none"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      >
        <line
          className="stroke-foreground/35"
          strokeDasharray="3 4"
          vectorEffect="non-scaling-stroke"
          x1={BEFORE * BAR_PITCH}
          x2={WIDTH}
          y1={HEIGHT - BASELINE}
          y2={HEIGHT - BASELINE}
        />
        {BARS.map((bar) => (
          <rect
            className={cn(bar.isAfter ? "fill-info" : "fill-foreground/30")}
            height={bar.height}
            key={bar.x}
            width={BAR_WIDTH}
            x={bar.x}
            y={HEIGHT - bar.height}
          />
        ))}
      </svg>
    </div>
    <figcaption className="flex justify-between gap-4 border-t bg-sunken px-5 py-3.5 text-muted-foreground text-xs lg:px-7">
      <span>
        <span className="font-medium text-foreground">7k requests</span> per
        minute
      </span>
      <span>1 second, illustrated</span>
    </figcaption>
  </figure>
);
