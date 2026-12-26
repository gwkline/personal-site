import { useId } from "react";

import type { ExperimentGraphic } from "@/components/home/experiments";
import { WALLPAPER_PALETTES } from "@/components/wallpaper/wallpaper-types";
import { cn } from "@/lib/utils";

const STRANDS = Array.from({ length: 40 }, (_, index) => {
  const t = index / 39;
  const path = `M-10 ${95 + t * 60} C60 ${150 - t * 130} 90 ${-40 + t * 230} 165 ${40 + t * 45} S250 ${150 - t * 190} 330 ${-20 + t * 120}`;
  return {
    delay: `${index * 9}ms`,
    path,
    // Two swells across the sheet, so neighbours bunch and part as it moves.
    shift: `${(Math.sin(t * Math.PI * 4) * 11 - 8).toFixed(1)}px`,
  };
});

const WallpaperPreview = () => {
  const id = useId();
  const [base, mid, highlight, light] =
    WALLPAPER_PALETTES.find((palette) => palette.id === "signal")?.colors ??
    WALLPAPER_PALETTES[0].colors;
  return (
    <svg
      aria-hidden="true"
      className="size-full"
      preserveAspectRatio="xMidYMid slice"
      viewBox="0 0 320 200"
    >
      <defs>
        <linearGradient id={id}>
          <stop stopColor={base} />
          <stop offset=".35" stopColor={mid} />
          <stop offset=".55" stopColor={light} />
          <stop offset=".75" stopColor={highlight} />
          <stop offset="1" stopColor={mid} />
        </linearGradient>
      </defs>
      <rect fill={base} height="200" width="320" />
      <g fill="none" stroke={`url(#${id})`} transform="translate(0 30)">
        {STRANDS.map((strand) => (
          <path
            className="transition-[translate] duration-reveal ease-in-out delay-(--delay) group-[:is(:hover,:focus-visible)]/item:translate-y-(--shift) motion-reduce:delay-0"
            d={strand.path}
            key={strand.path}
            style={
              {
                "--delay": strand.delay,
                "--shift": strand.shift,
              } as React.CSSProperties
            }
          />
        ))}
      </g>
    </svg>
  );
};

/** The NYC Marathon course as drawn on the 75 Hard page, simplified. */
const COURSE =
  "27,164 67,149 77,133 123,119 144,135 169,128 190,109 186,81 255,59 267,62 286,53 289,31 275,24 261,36 235,45 226,54 202,62 195,52";

/** The same course as a motion path for the runner's marker. */
const COURSE_PATH = `path("M${COURSE.replaceAll(" ", "L")}")`;

const EndurancePreview = () => (
  <svg
    aria-hidden="true"
    className="size-full"
    preserveAspectRatio="xMidYMid slice"
    viewBox="0 0 320 200"
  >
    <path
      className="fill-fill-1 stroke-foreground/15"
      d="M0 134 24 128 43 142 41 182 32 200H0ZM53 200 55 154 73 137 91 88 125 99 164 107 191 97 223 87 266 78 320 81V200ZM100 74 149 43 204 17 258 15 267 44 235 62 194 85 137 92Z"
    />
    <polyline
      className="fill-none stroke-foreground"
      points={COURSE}
      strokeLinejoin="round"
      strokeWidth="3"
    />
    <circle
      className="fill-background stroke-foreground"
      cx="27"
      cy="164"
      r="5"
      strokeWidth="2.5"
    />
    <circle className="fill-primary" cx="195" cy="52" r="6" />
    {/* Only hovering has a duration, so leaving puts the runner back on the start. */}
    <g className="opacity-0 group-[:is(:hover,:focus-visible)]/item:opacity-100">
      <polyline
        className="fill-none stroke-primary ease-in-out [stroke-dasharray:1] [stroke-dashoffset:1] group-[:is(:hover,:focus-visible)]/item:transition-[stroke-dashoffset] group-[:is(:hover,:focus-visible)]/item:duration-[calc(var(--transition-duration-reveal)*2)] group-[:is(:hover,:focus-visible)]/item:[stroke-dashoffset:0]"
        pathLength="1"
        points={COURSE}
        strokeLinejoin="round"
        strokeWidth="3"
      />
      <circle
        className="fill-primary stroke-sunken ease-in-out [offset-distance:0%] group-[:is(:hover,:focus-visible)]/item:transition-[offset-distance] group-[:is(:hover,:focus-visible)]/item:duration-[calc(var(--transition-duration-reveal)*2)] group-[:is(:hover,:focus-visible)]/item:[offset-distance:100%]"
        r="7"
        strokeWidth="2.5"
        style={{ offsetPath: COURSE_PATH, offsetRotate: "0deg" }}
      />
    </g>
  </svg>
);

const DOORS = [40, 128, 216] as const;

const TORCHES = [116, 204] as const;

const Torch = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <g className="opacity-0 transition-opacity duration-slow group-[:is(:hover,:focus-visible)]/item:opacity-100">
      <path
        className="fill-warning/15 group-[:is(:hover,:focus-visible)]/item:animate-pulse"
        d="M-12 60h24v8h8v8h8v24h-8v8h-8v8h-24v-8h-8v-8h-8V76h8v-8h8z"
      />
    </g>
    <path className="fill-foreground/40" d="M-2 96h4v20h-4zM-6 92H6v4H-6z" />
    <path
      className="origin-bottom scale-y-50 fill-warning/60 transition-[scale,fill] duration-base [transform-box:fill-box] group-[:is(:hover,:focus-visible)]/item:scale-y-100 group-[:is(:hover,:focus-visible)]/item:fill-warning"
      d="M-4 92V80h4v-8h4v20z"
    />
  </g>
);

const DepthsPreview = () => (
  <svg
    aria-hidden="true"
    className="size-full"
    preserveAspectRatio="xMidYMid slice"
    shapeRendering="crispEdges"
    viewBox="0 0 320 200"
  >
    <path
      className="fill-none stroke-foreground/10"
      d="M0 40H320M0 72H320M0 104H320M0 136H320M32 8V40M96 8V40M160 8V40M224 8V40M288 8V40M8 40V72M112 72V104M200 40V72M304 72V104M16 104V136M104 136V104M208 104V136M312 104V136"
      strokeWidth="2"
    />
    <rect className="fill-fill-2" height="48" width="320" y="152" />
    {DOORS.map((x, index) => (
      <g key={x}>
        <path
          className="fill-fill-4"
          d={`M${x} 152V72h8v-8h8v-8h32v8h8v8h8v80z`}
        />
        <path
          className={index === 1 ? "fill-warning" : "fill-background"}
          d={`M${x + 8} 152V80h8v-8h32v8h8v72z`}
        />
        {index === 1 ? null : (
          <path
            className="fill-warning/30 opacity-0 transition-opacity delay-150 duration-slow group-[:is(:hover,:focus-visible)]/item:opacity-100 motion-reduce:delay-0"
            d={`M${x + 8} 152V80h8v-8h32v8h8v72z`}
          />
        )}
        {index === 1 ? (
          <path
            className="fill-warning/20 transition-[fill] duration-slow group-[:is(:hover,:focus-visible)]/item:fill-warning/40"
            d={`M${x + 8} 152h48l24 48h-96z`}
          />
        ) : null}
      </g>
    ))}
    {TORCHES.map((x) => (
      <Torch key={x} x={x} />
    ))}
    <g className="fill-foreground" transform="translate(148 144)">
      <path
        className="transition-[translate] duration-slow group-[:is(:hover,:focus-visible)]/item:-translate-y-2"
        d="M8 0h12v8h4v16h-4v8h-4v-8h-4v8H8v-8H4V8h4z"
      />
    </g>
  </svg>
);

const SWATCHES = [
  "bg-foreground",
  "bg-primary",
  "bg-info",
  "bg-success",
  "bg-warning",
] as const;

const StorybookPreview = () => (
  <div className="flex size-full flex-col justify-center gap-2 p-3 sm:gap-4 sm:p-7">
    <span className="flex gap-1 sm:gap-2">
      {SWATCHES.map((swatch, index) => (
        <span
          className={cn(
            "aspect-square flex-1 rounded-sm transition-[translate] duration-base delay-(--delay) group-[:is(:hover,:focus-visible)]/item:-translate-y-1 motion-reduce:delay-0",
            swatch
          )}
          key={swatch}
          style={{ "--delay": `${index * 40}ms` } as React.CSSProperties}
        />
      ))}
    </span>
    <span className="hidden items-center gap-3 sm:flex">
      <span className="rounded-md bg-foreground px-3 py-1.5 font-medium text-background text-xs">
        Button
      </span>
      <span className="rounded-md border bg-control px-3 py-1.5 text-xs">
        Outline
      </span>
      <span className="ml-auto flex h-5 w-9 rounded-full bg-fill-4 p-0.5 transition-colors duration-base group-[:is(:hover,:focus-visible)]/item:bg-info">
        <span className="size-4 rounded-full bg-foreground transition-[translate,background-color] duration-base ease-snap group-[:is(:hover,:focus-visible)]/item:translate-x-4 group-[:is(:hover,:focus-visible)]/item:bg-background" />
      </span>
    </span>
    <span className="h-1.5 rounded-full bg-fill-3">
      <span className="block h-full w-3/5 rounded-full bg-foreground transition-[width] duration-slow group-[:is(:hover,:focus-visible)]/item:w-4/5" />
    </span>
  </div>
);

const HOMELAB_NODES = [
  { label: "k3s-01", x: 36 },
  { label: "k3s-02", x: 124 },
  { label: "k3s-03", x: 212 },
] as const;

const HOMELAB_BAR_WIDTHS = [38, 28, 44] as const;

const HomelabPreview = () => (
  <svg
    aria-hidden="true"
    className="size-full"
    preserveAspectRatio="xMidYMid slice"
    viewBox="0 0 320 200"
  >
    <path
      className="fill-none stroke-foreground/15"
      d="M72 52V78M160 52V78M248 52V78M72 52H248"
      strokeWidth="2"
    />
    <path
      className="fill-none stroke-info/60 transition-[stroke-dashoffset] duration-reveal ease-in-out [stroke-dasharray:1] [stroke-dashoffset:1] group-[:is(:hover,:focus-visible)]/item:[stroke-dashoffset:0]"
      d="M72 52H248"
      pathLength="1"
      strokeWidth="2"
    />
    <rect
      className="fill-raised stroke-foreground/20"
      height="24"
      rx="6"
      width="112"
      x="104"
      y="20"
    />
    <circle
      className="fill-info transition-transform duration-base group-[:is(:hover,:focus-visible)]/item:scale-125"
      cx="118"
      cy="32"
      r="3.5"
    />
    <rect
      className="fill-foreground/60"
      height="4"
      rx="2"
      width="44"
      x="128"
      y="30"
    />
    <rect
      className="fill-info/50"
      height="4"
      rx="2"
      width="22"
      x="182"
      y="30"
    />
    {HOMELAB_NODES.map((node, index) => (
      <g key={node.label} transform={`translate(${node.x} 78)`}>
        <rect
          className="fill-raised stroke-foreground/20 transition-colors duration-base group-[:is(:hover,:focus-visible)]/item:stroke-info/50"
          height="92"
          rx="10"
          width="72"
        />
        <circle
          className="fill-success transition-opacity duration-base delay-(--delay) motion-reduce:delay-0"
          cx="14"
          cy="16"
          r="3"
          style={{ "--delay": `${index * 60}ms` } as React.CSSProperties}
        />
        <rect
          className="fill-foreground/45"
          height="4"
          rx="2"
          width="34"
          x="24"
          y="14"
        />
        {[34, 48, 62].map((y, barIndex) => (
          <g key={y}>
            <rect
              className="fill-fill-2"
              height="6"
              rx="3"
              width="52"
              x="10"
              y={y}
            />
            <rect
              className={cn(
                "origin-left transition-[scale] duration-slow delay-(--delay) [transform-box:fill-box] motion-reduce:delay-0",
                barIndex === 0 ? "fill-info" : "fill-foreground/35",
                "scale-x-75 group-[:is(:hover,:focus-visible)]/item:scale-x-100"
              )}
              height="6"
              rx="3"
              style={
                {
                  "--delay": `${(index * 3 + barIndex) * 40}ms`,
                } as React.CSSProperties
              }
              width={HOMELAB_BAR_WIDTHS[barIndex]}
              x="10"
              y={y}
            />
          </g>
        ))}
      </g>
    ))}
  </svg>
);

const NARROWING_BRANCHES = [
  { active: false, width: 190, y: 84 },
  { active: false, width: 140, y: 112 },
  { active: true, width: 88, y: 140 },
] as const;

const NarrowingPreview = () => (
  <svg
    aria-hidden="true"
    className="size-full"
    preserveAspectRatio="xMidYMid slice"
    viewBox="0 0 320 200"
  >
    <path
      className="fill-none stroke-foreground/15"
      d="M52 54V150M52 94H74M52 122H74M52 150H74"
      strokeWidth="2"
    />
    <rect
      className="fill-raised stroke-foreground/20"
      height="26"
      rx="6"
      width="244"
      x="38"
      y="28"
    />
    {[0, 1, 2, 3, 4, 5].map((index) => (
      <rect
        className={cn(
          "transition-opacity duration-base",
          index === 2
            ? "fill-info"
            : "fill-foreground/30 group-[:is(:hover,:focus-visible)]/item:opacity-35"
        )}
        height="10"
        key={index}
        rx="3"
        width="32"
        x={48 + index * 38}
        y="36"
      />
    ))}
    {NARROWING_BRANCHES.map((branch, index) => (
      <g key={branch.y}>
        <rect
          className={cn(
            "transition-all duration-slow delay-(--delay) motion-reduce:delay-0",
            branch.active
              ? "fill-info/20 stroke-info"
              : "fill-raised stroke-foreground/15 group-[:is(:hover,:focus-visible)]/item:opacity-45"
          )}
          height="20"
          rx="5"
          style={{ "--delay": `${index * 50}ms` } as React.CSSProperties}
          width={branch.width}
          x="74"
          y={branch.y}
        />
        <rect
          className={cn(
            "origin-left transition-[scale] duration-slow delay-(--delay) [transform-box:fill-box] motion-reduce:delay-0",
            branch.active
              ? "fill-info group-[:is(:hover,:focus-visible)]/item:scale-x-100"
              : "fill-foreground/35 group-[:is(:hover,:focus-visible)]/item:scale-x-50"
          )}
          height="6"
          rx="3"
          style={{ "--delay": `${index * 50}ms` } as React.CSSProperties}
          width={branch.width - 20}
          x="84"
          y={branch.y + 7}
        />
      </g>
    ))}
    <rect
      className="fill-primary/20 stroke-primary transition-transform duration-base group-[:is(:hover,:focus-visible)]/item:-translate-x-2"
      height="20"
      rx="5"
      width="56"
      x="226"
      y="140"
    />
    <rect
      className="fill-primary transition-transform duration-base group-[:is(:hover,:focus-visible)]/item:-translate-x-2"
      height="6"
      rx="3"
      width="36"
      x="236"
      y="147"
    />
  </svg>
);

const PREVIEWS: Record<ExperimentGraphic, () => React.ReactNode> = {
  depths: DepthsPreview,
  endurance: EndurancePreview,
  homelab: HomelabPreview,
  narrowing: NarrowingPreview,
  storybook: StorybookPreview,
  wallpaper: WallpaperPreview,
};

/** A still of the experiment, drawn without starting it. */
export const ExperimentPreview = ({
  className,
  graphic,
}: {
  className?: string;
  graphic: ExperimentGraphic;
}) => {
  const Preview = PREVIEWS[graphic];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "dark block overflow-hidden rounded-xl border bg-sunken text-foreground",
        className
      )}
    >
      <Preview />
    </span>
  );
};
