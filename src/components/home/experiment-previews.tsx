import { useId } from "react";

import { WALLPAPER_PALETTES } from "@/components/wallpaper/wallpaper-types";
import type { PlaygroundGraphic } from "@/lib/playground";
import { cn } from "@/lib/utils";

const STRANDS = Array.from({ length: 40 }, (_, index) => {
  const t = index / 39;
  return `M-10 ${95 + t * 60} C60 ${150 - t * 130} 90 ${-40 + t * 230} 165 ${40 + t * 45} S250 ${150 - t * 190} 330 ${-20 + t * 120}`;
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
          <path d={strand} key={strand} />
        ))}
      </g>
    </svg>
  );
};

/** The NYC Marathon course as drawn on the 75 Hard page, simplified. */
const COURSE =
  "27,164 67,149 77,133 123,119 144,135 169,128 190,109 186,81 255,59 267,62 286,53 289,31 275,24 261,36 235,45 226,54 202,62 195,52";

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
  </svg>
);

const DOORS = [40, 128, 216] as const;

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
        {index === 1 ? (
          <path className="fill-warning/20" d={`M${x + 8} 152h48l24 48h-96z`} />
        ) : null}
      </g>
    ))}
    <g className="fill-foreground" transform="translate(148 144)">
      <path d="M8 0h12v8h4v16h-4v8h-4v-8h-4v8H8v-8H4V8h4z" />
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
      {SWATCHES.map((swatch) => (
        <span
          className={cn("aspect-square flex-1 rounded-sm", swatch)}
          key={swatch}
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
      <span className="ml-auto flex h-5 w-9 justify-end rounded-full bg-info p-0.5">
        <span className="size-4 rounded-full bg-background" />
      </span>
    </span>
    <span className="h-1.5 rounded-full bg-fill-3">
      <span className="block h-full w-3/5 rounded-full bg-foreground" />
    </span>
  </div>
);

const PREVIEWS: Record<PlaygroundGraphic, () => React.ReactNode> = {
  depths: DepthsPreview,
  endurance: EndurancePreview,
  storybook: StorybookPreview,
  wallpaper: WallpaperPreview,
};

/** A still of the experiment, drawn without starting it. */
export const ExperimentPreview = ({
  className,
  graphic,
}: {
  className?: string;
  graphic: PlaygroundGraphic;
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
