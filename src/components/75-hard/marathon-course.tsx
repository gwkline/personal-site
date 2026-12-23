import { useState } from "react";

import { useIsMobile } from "@/hooks/use-mobile";
import type { ChallengeDay } from "@/lib/hard75";
import { REQUIREMENT_COUNT } from "@/lib/hard75";
import { cn } from "@/lib/utils";

type Point = readonly [number, number];

const HEIGHT = 360;
const WIDTH = 1080;
const PHONE_WIDTH = 360;

// The course runs left to right, with north toward the right edge.
const COURSE: Point[] = [
  [90, 295],
  [225, 268],
  [259, 240],
  [414, 215],
  [487, 243],
  [570, 230],
  [640, 197],
  [626, 146],
  [860, 106],
  [899, 111],
  [964, 95],
  [974, 55],
  [926, 43],
  [881, 65],
  [791, 80],
  [763, 97],
  [680, 111],
  [657, 94],
];

// Math.hypot differs in its last digits between Node and browsers, which
// breaks hydration unless the results are rounded.
const round = (value: number) => Math.round(value * 100) / 100;

const buildRoute = (width: number) => {
  const points = COURSE.map(([x, y]) => [(x * width) / WIDTH, y] as const);
  let length = 0;
  const segments = points.slice(1).map(([x, y], i) => {
    const [left, top] = points[i];
    const dx = x - left;
    const dy = y - top;
    const distance = Math.hypot(dx, dy);
    length += distance;
    return { distance, dx, dy, end: length, left, top };
  });
  const at = (fraction: number): Point => {
    const position = length * fraction;
    const segment = segments.find((s) => s.end >= position);
    if (!segment) {
      return points.at(-1) ?? points[0];
    }
    const t = 1 - (segment.end - position) / segment.distance;
    return [
      round(segment.left + segment.dx * t),
      round(segment.top + segment.dy * t),
    ];
  };
  return { at, path: points.map((p) => p.join(",")).join(" "), width };
};

const desktop = buildRoute(WIDTH);
const phone = buildRoute(PHONE_WIDTH);

const SHORELINE = [
  "M0 0H577L534 21 411 48 372 64 248 88 172 85 136 119 80 122 54 158 0 173Z",
  "M0 241L35 218 59 235 105 226 129 255 143 296 139 327 109 360H0Z",
  "M178 360L185 277 214 232 247 205 259 181 306 158 332 178 372 176 420 191 502 178 552 194 599 176 644 174 708 156 751 161 769 149 846 140 896 153 982 124 1080 145V360Z",
  "M339 134L392 98 504 78 525 61 689 30 762 27 857 11 879 27 872 49 902 78 886 96 844 91 794 111 693 130 655 153 587 166 544 158 464 168 433 155 386 163 343 149Z",
  "M895 0H1080V107L1033 99 956 116 916 103 922 72 894 45Z",
].join(" ");

const MapGround = ({ mobile }: { mobile: boolean }) => (
  <g className="pointer-events-none">
    <defs>
      <pattern
        id="city-blocks"
        width={mobile ? 37 : 16}
        height="30"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-10)"
      >
        <path
          className="fill-none stroke-foreground/10"
          d={mobile ? "M0 30V0H37" : "M0 30V0H16"}
          strokeWidth="1.5"
        />
      </pattern>
    </defs>
    <g transform={mobile ? "scale(0.333333 1)" : undefined}>
      <path d={SHORELINE} className="fill-card stroke-foreground/15" />
      <path d={SHORELINE} fill="url(#city-blocks)" />
      <path
        className="fill-success/15 stroke-success/20"
        d="M638 81L766 59 771 94 643 116ZM376 250L430 269 411 311 367 294ZM1000 0H1080V43L1036 56Z"
      />
      <path
        className="fill-none stroke-foreground/10"
        strokeWidth="3"
        d="M200 360L249 267 336 201 463 360M321 360L345 270 482 248 518 209 661 227 801 163 971 360M744 360L811 273 1030 231M874 360L909 164M380 137L848 53"
      />
    </g>
    <g
      className="font-medium fill-muted-foreground"
      fontSize={mobile ? 12 : 15}
      textAnchor="middle"
    >
      <text x={mobile ? 53 : 80} y="332">
        Staten Island
      </text>
      <text x={mobile ? 131 : 337} y="284">
        Brooklyn
      </text>
      <text x={mobile ? 273 : 791} y="232">
        Queens
      </text>
      <text x={mobile ? 166 : 490} y="129">
        Manhattan
      </text>
      <text x={mobile ? 328 : 1014} y="27">
        Bronx
      </text>
    </g>
    <g
      className="font-mono fill-foreground font-medium"
      fontSize={mobile ? 12 : 14}
    >
      <text x={mobile ? 13 : 66} y="271">
        Start
      </text>
      <text x={mobile ? 208 : 638} y="88" textAnchor="end">
        Finish
      </text>
    </g>
  </g>
);

const getMarkerLabel = (day: ChallengeDay) => {
  if (day.isFuture) {
    return "Upcoming";
  }
  if (day.isComplete) {
    return "Complete";
  }
  if (day.completedCount > 0) {
    return `${day.completedCount}/${REQUIREMENT_COUNT} complete`;
  }
  return "Unlogged";
};

export const MarathonCourseGraphic = ({
  days,
  equivalentDays,
  onSelectDay,
}: {
  days: ChallengeDay[];
  equivalentDays: number;
  onSelectDay: (day: ChallengeDay) => void;
}) => {
  const mobile = useIsMobile();
  const [hovered, setHovered] = useState<number | null>(null);
  const { at, path, width } = mobile ? phone : desktop;
  const progress = equivalentDays / days.length;
  const [runnerX, runnerY] = at(progress);
  const markers = days.map((_, i) => at(i / (days.length - 1)));
  const active = hovered === null ? null : days[hovered];
  const [x, y] = hovered === null ? [0, 0] : markers[hovered];

  return (
    <div className="relative overflow-hidden rounded-xl border bg-info/10">
      <svg
        aria-labelledby="course-map-title course-map-description"
        className="block w-full"
        viewBox={`0 0 ${width} ${HEIGHT}`}
      >
        <title id="course-map-title">75-day challenge course</title>
        <desc id="course-map-description">
          A stylized New York City Marathon route. Each marker opens a daily
          log. The runner shows the share of all tasks completed.
        </desc>
        <MapGround mobile={mobile} />
        <g
          className="pointer-events-none fill-none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={mobile ? 2 : 3}
        >
          <polyline
            className="stroke-card"
            points={path}
            strokeWidth={mobile ? 7 : 12}
          />
          <polyline className="stroke-foreground/55" points={path} />
          <polyline
            className="stroke-primary"
            points={path}
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - progress}
          />
        </g>
        {days.map((day, i) => {
          const [cx, cy] = markers[i];
          // Stop each hit area halfway to its neighbors, even on tight turns.
          const radius = Math.min(
            ...markers
              .slice(Math.max(i - 1, 0), i + 2)
              .filter((point) => point !== markers[i])
              .map(([px, py]) => round(Math.hypot(px - cx, py - cy) / 2))
          );
          return (
            <g
              aria-label={
                day.isFuture
                  ? undefined
                  : `Open day ${day.dayIndex}: ${getMarkerLabel(day)}`
              }
              className={cn("outline-none", !day.isFuture && "cursor-pointer")}
              key={day.dayIndex}
              onClick={day.isFuture ? undefined : () => onSelectDay(day)}
              onBlur={() => setHovered(null)}
              onFocus={() => setHovered(i)}
              onKeyDown={(event) => {
                if (
                  !day.isFuture &&
                  (event.key === "Enter" || event.key === " ")
                ) {
                  event.preventDefault();
                  onSelectDay(day);
                }
              }}
              onPointerEnter={() => setHovered(i)}
              onPointerLeave={() => setHovered(null)}
              role={day.isFuture ? undefined : "button"}
              tabIndex={day.isFuture ? undefined : 0}
            >
              <circle className="fill-transparent" cx={cx} cy={cy} r={radius} />
              <circle
                className={cn(
                  "pointer-events-none fill-card stroke-foreground/70",
                  day.completedCount > 0 && "fill-chart-4 stroke-chart-4",
                  day.isComplete && "fill-primary stroke-primary",
                  i === days.length - 1 && "fill-foreground",
                  hovered === i && "fill-ring stroke-ring"
                )}
                cx={cx}
                cy={cy}
                r={mobile ? 2 : 3.5}
                strokeWidth={mobile ? 1.2 : 1.75}
              />
            </g>
          );
        })}
        <g
          className="pointer-events-none"
          data-testid="marathon-runner"
          transform={`translate(${runnerX} ${runnerY})`}
        >
          <circle className="fill-primary/20" r={mobile ? 12 : 18} />
          <circle
            className="fill-primary stroke-card"
            r={mobile ? 6 : 9}
            strokeWidth="2.5"
          />
        </g>
      </svg>
      {active ? (
        <span
          className="pointer-events-none absolute -translate-x-1/2 rounded-md bg-foreground px-2 py-1.5 font-mono text-xs whitespace-nowrap text-background shadow-card"
          style={{
            left: `clamp(6rem, ${(x / width) * 100}%, 100% - 6rem)`,
            top: `calc(${(y / HEIGHT) * 100}% + ${y < 70 ? "1rem" : "-3rem"})`,
          }}
        >
          Day {active.dayIndex} · {getMarkerLabel(active)}
        </span>
      ) : null}
    </div>
  );
};
