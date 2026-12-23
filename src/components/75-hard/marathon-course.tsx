import { useState } from "react";

import type { ChallengeDay } from "@/lib/hard75";
import { REQUIREMENT_COUNT } from "@/lib/hard75";
import { cn } from "@/lib/utils";

type Point = readonly [number, number];

const HEIGHT = 360;
const WIDTH = 1080;
const MAP_WIDTH = 600;

const courseNotes = [
  [
    1,
    "Staten Island",
    "The first climb starts at the gun. The Verrazzano-Narrows Bridge is the highest point on the course.",
  ],
  [
    7,
    "Brooklyn",
    "The course settles into a long straight run up Fourth Avenue, from Bay Ridge to the turn at Atlantic Avenue.",
  ],
  [
    19,
    "Fort Greene",
    "After the turn at Barclays Center, the course bends east through Fort Greene and out toward Bedford Avenue.",
  ],
  [
    24,
    "Greenpoint",
    "North of Williamsburg, Manhattan Avenue leads to the Pulaski Bridge and the halfway mark.",
  ],
  [
    29,
    "Queens",
    "A short stretch through Long Island City separates two climbs: the Pulaski and Queensboro bridges.",
  ],
  [
    33,
    "Queensboro Bridge",
    "There are no spectators on the bridge. The crowd on First Avenue is waiting just around the bend.",
  ],
  [
    37,
    "First Avenue",
    "From the foot of the bridge, runners can see straight up First Avenue toward the Bronx.",
  ],
  [
    50,
    "The Bronx",
    "Two bridges bookend the shortest borough visit: in over Willis Avenue and out over Madison Avenue.",
  ],
  [
    62,
    "Fifth Avenue",
    "Back in Manhattan, the course loops around Marcus Garvey Park before the long climb alongside Central Park.",
  ],
  [
    69,
    "Central Park",
    "The route winds through the park, slips out onto Central Park South and turns back in at Columbus Circle.",
  ],
  [
    75,
    "The finish",
    "One last uphill in Central Park, just past Tavern on the Green. Five boroughs and 26.2 miles from the start.",
  ],
] as const;

export const getCourseNote = (day: number) =>
  courseNotes.findLast(([start]) => start <= day) ?? courseNotes[0];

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

const { at, path, width } = buildRoute(MAP_WIDTH);

const SHORELINE = [
  "M0 0H577L534 21 411 48 372 64 248 88 172 85 136 119 80 122 54 158 0 173Z",
  "M0 241L35 218 59 235 105 226 129 255 143 296 139 327 109 360H0Z",
  "M178 360L185 277 214 232 247 205 259 181 306 158 332 178 372 176 420 191 502 178 552 194 599 176 644 174 708 156 751 161 769 149 846 140 896 153 982 124 1080 145V360Z",
  "M339 134L392 98 504 78 525 61 689 30 762 27 857 11 879 27 872 49 902 78 886 96 844 91 794 111 693 130 655 153 587 166 544 158 464 168 433 155 386 163 343 149Z",
  "M895 0H1080V107L1033 99 956 116 916 103 922 72 894 45Z",
].join(" ");

const MapGround = () => (
  <g className="pointer-events-none">
    <defs>
      <pattern
        id="city-blocks"
        width="20"
        height="24"
        patternUnits="userSpaceOnUse"
        patternTransform="rotate(-10)"
      >
        <path
          className="fill-none stroke-foreground/10"
          d="M0 24V0H20"
          strokeWidth="1.5"
        />
      </pattern>
    </defs>
    <g transform={`scale(${width / WIDTH} 1)`}>
      <path d={SHORELINE} className="fill-muted stroke-foreground/15" />
      <path d={SHORELINE} fill="url(#city-blocks)" />
      <path
        className="fill-success/25 stroke-success/20"
        d="M638 81L766 59 771 94 643 116ZM376 250L430 269 411 311 367 294ZM1000 0H1080V43L1036 56Z"
      />
      <path
        className="fill-none stroke-foreground/10"
        strokeWidth="3"
        d="M200 360L249 267 336 201 463 360M321 360L345 270 482 248 518 209 661 227 801 163 971 360M744 360L811 273 1030 231M874 360L909 164M380 137L848 53"
      />
    </g>
    <g
      className="font-medium fill-muted-foreground text-lg sm:text-sm"
      textAnchor="middle"
    >
      <text x="70" y="336">
        Staten Island
      </text>
      <text x="189" y="289">
        Brooklyn
      </text>
      <text x="451" y="228">
        Queens
      </text>
      <text x="260" y="125">
        Manhattan
      </text>
      <text x="542" y="28">
        Bronx
      </text>
    </g>
    <g className="font-mono fill-foreground text-lg sm:text-xs">
      <text x="29" y="270">
        Start
      </text>
      <text x="339" y="88" textAnchor="end">
        Finish
      </text>
    </g>
  </g>
);

const ARROW_STEPS: Partial<Record<string, -1 | 1>> = {
  ArrowDown: -1,
  ArrowLeft: -1,
  ArrowRight: 1,
  ArrowUp: 1,
};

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
  selectedDay,
  onSelectDay,
}: {
  days: ChallengeDay[];
  selectedDay: number;
  onSelectDay: (index: number) => void;
}) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const progress = (selectedDay - 1) / (days.length - 1);
  const markers = days.map((_, i) => at(i / (days.length - 1)));
  const active = hovered === null ? null : days[hovered];
  const [x, y] = hovered === null ? [0, 0] : markers[hovered];

  return (
    <div className="relative overflow-hidden bg-info/20">
      <svg
        aria-labelledby="course-map-title course-map-description"
        className="block w-full"
        viewBox={`0 0 ${width} ${HEIGHT}`}
      >
        <title id="course-map-title">75-day challenge course</title>
        <desc id="course-map-description">
          A stylized New York City Marathon route. Each marker opens a daily
          log. The orange line ends at the selected day.
        </desc>
        <MapGround />
        <g
          className="pointer-events-none fill-none"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="4"
        >
          <polyline className="stroke-card" points={path} strokeWidth="9" />
          <polyline className="stroke-foreground/25" points={path} />
          <polyline
            className="stroke-primary motion-safe:transition-[stroke-dashoffset] duration-base ease-out"
            points={path}
            pathLength="1"
            strokeDasharray="1"
            strokeDashoffset={1 - progress}
          />
        </g>
        {days.map((day, i) => {
          const [cx, cy] = markers[i];
          const selected = day.dayIndex === selectedDay;
          const [start, place] = getCourseNote(day.dayIndex);
          const milestone = start === day.dayIndex;
          return (
            <g
              aria-pressed={day.isFuture ? undefined : selected}
              aria-label={
                day.isFuture
                  ? undefined
                  : `Open day ${day.dayIndex}: ${getMarkerLabel(day)}, ${place}`
              }
              className={cn("outline-none", !day.isFuture && "cursor-pointer")}
              key={day.dayIndex}
              onClick={
                day.isFuture ? undefined : () => onSelectDay(day.dayIndex)
              }
              onBlur={() => setHovered(null)}
              onFocus={() => setHovered(i)}
              onKeyDown={(event) => {
                if (
                  !day.isFuture &&
                  (event.key === "Enter" || event.key === " ")
                ) {
                  event.preventDefault();
                  onSelectDay(day.dayIndex);
                }
                const step = ARROW_STEPS[event.key];
                if (!step || event.altKey || event.ctrlKey || event.metaKey) {
                  return;
                }
                event.preventDefault();
                const target = days[i + step];
                if (!target || target.isFuture) {
                  return;
                }
                onSelectDay(target.dayIndex);
                const { nextElementSibling, previousElementSibling } =
                  event.currentTarget;
                const marker =
                  step === 1 ? nextElementSibling : previousElementSibling;
                if (marker instanceof SVGElement) {
                  marker.focus();
                }
              }}
              onPointerEnter={() => setHovered(i)}
              onPointerLeave={() => setHovered(null)}
              role={day.isFuture ? undefined : "button"}
              tabIndex={selected && !day.isFuture ? 0 : -1}
            >
              <circle className="fill-transparent" cx={cx} cy={cy} r="7" />
              <circle
                className={cn(
                  "pointer-events-none origin-center fill-card stroke-foreground/25 [transform-box:fill-box] transition-[fill,stroke,scale] duration-fast ease-out",
                  day.dayIndex <= selectedDay && "stroke-primary",
                  day.isComplete && "fill-success stroke-card",
                  hovered === i && "fill-ring stroke-card motion-safe:scale-150"
                )}
                cx={cx}
                cy={cy}
                r={milestone || day.updatedAt ? 3.5 : 2.25}
                strokeWidth="1.5"
              />
            </g>
          );
        })}
        <g
          className="pointer-events-none motion-safe:transition-[offset-distance] duration-base ease-out"
          data-testid="marathon-runner"
          style={{
            offsetAnchor: "0px 0px",
            offsetDistance: `${progress * 100}%`,
            offsetPath: `path("M${path}")`,
            offsetRotate: "0deg",
          }}
        >
          <circle className="fill-primary/25" r="20" />
          {!active && (
            <g className="fill-foreground">
              <rect x="-40" y="-40" width="80" height="26" rx="7" />
              <path d="M-6 -15L0 -10L6 -15" />
              <text
                textAnchor="middle"
                className="fill-background font-mono text-base font-medium sm:text-sm"
                y="-22"
              >
                Day {selectedDay}
              </text>
            </g>
          )}
          <circle
            className="fill-primary stroke-card"
            r="9"
            strokeWidth="2.5"
          />
        </g>
      </svg>
      {active ? (
        <span
          className="pointer-events-none absolute -translate-x-1/2 rounded-md bg-foreground px-2 py-1.5 font-mono text-xs whitespace-nowrap text-background shadow-card"
          style={{
            left: `clamp(6rem, ${(x / width) * 100}%, 100% - 6rem)`,
            top: `calc(${(y / HEIGHT) * 100}% + ${y < 145 ? "1rem" : "-4.25rem"})`,
          }}
        >
          <span className="block font-sans font-medium">
            {getCourseNote(active.dayIndex)[1]}
          </span>
          Day {active.dayIndex} · {getMarkerLabel(active)}
        </span>
      ) : null}
    </div>
  );
};
