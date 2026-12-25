import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useId, useState } from "react";

import { ExperimentPreview } from "@/components/home/experiment-previews";
import {
  WALLPAPER_MODE_IDS,
  WALLPAPER_PALETTES,
} from "@/components/wallpaper/wallpaper-types";
import type {
  WallpaperMode,
  WallpaperPalette,
} from "@/components/wallpaper/wallpaper-types";
import type { PlaygroundItem } from "@/lib/playground";

const eyebrowClass =
  "font-mono text-micro uppercase tracking-eyebrow text-muted-foreground";

const modeNames: Record<WallpaperMode, string> = {
  ascii: "ascii",
  aurora: "Flow",
  interference: "Interference",
  refraction: "Glass",
  topography: "Contour",
};

const treatments: Record<
  WallpaperMode,
  { dash?: string; step: number; width: number }
> = {
  ascii: { dash: "2 6", step: 3, width: 2.5 },
  aurora: { step: 1, width: 1.2 },
  interference: { step: 2, width: 1.2 },
  refraction: { step: 9, width: 7 },
  topography: { step: 3, width: 2 },
};

const strands = Array.from({ length: 96 }, (_, index) => {
  const t = index / 95;
  return `M-50 ${280 + t * 260} C260 ${480 - t * 410} 350 ${-140 + t * 730} 630 ${162 + t * 128} S940 ${490 - t * 680} 1270 ${-70 + t * 370}`;
});

const FlowPreview = ({
  mode,
  palette,
}: {
  mode: WallpaperMode;
  palette: WallpaperPalette;
}) => {
  const id = useId();
  const [, mid, highlight, light] = palette.colors;
  const { dash, step, width } = treatments[mode];
  return (
    <div className="relative aspect-[2/1] md:aspect-auto md:min-h-64">
      <svg
        aria-hidden="true"
        className="absolute inset-0 size-full"
        viewBox="0 0 1200 420"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id={id}>
            <stop stopColor={mid} />
            <stop offset=".35" stopColor={highlight} />
            <stop
              offset=".55"
              stopColor={highlight}
              className="dark:[stop-color:var(--flow-light)]"
              style={{ "--flow-light": light } as React.CSSProperties}
            />
            <stop offset=".75" stopColor={mid} />
            <stop offset="1" stopColor={highlight} />
          </linearGradient>
          <radialGradient id={`${id}-fade`} r=".52">
            <stop offset=".28" className="[stop-color:var(--foreground)]" />
            <stop offset="1" stopOpacity="0" />
          </radialGradient>
          <mask id={`${id}-mask`} className="[mask-type:alpha]">
            <rect width="1200" height="420" fill={`url(#${id}-fade)`} />
          </mask>
          <filter
            id={`${id}-blur`}
            x="-25%"
            y="-50%"
            width="150%"
            height="200%"
          >
            <feGaussianBlur stdDeviation="26" />
          </filter>
          <g id={`${id}-strands`}>
            {strands
              .filter((_, index) => index % step === 0)
              .map((d) => (
                <path key={d} d={d} />
              ))}
          </g>
        </defs>
        <g stroke={`url(#${id})`} fill="none" mask={`url(#${id}-mask)`}>
          {mode === "aurora" && (
            <path
              d={strands[48]}
              filter={`url(#${id}-blur)`}
              strokeWidth="65"
              className="opacity-20 dark:opacity-60"
            />
          )}
          <g strokeWidth={width} strokeDasharray={dash} className="opacity-90">
            <use href={`#${id}-strands`} />
            {mode === "interference" && (
              <use
                href={`#${id}-strands`}
                transform="translate(1200 0) scale(-1 1)"
              />
            )}
          </g>
        </g>
      </svg>
    </div>
  );
};

export const WallpaperFeature = ({ item }: { item: PlaygroundItem }) => {
  const controlId = useId();
  const [palette, setPalette] = useState(WALLPAPER_PALETTES[0]);
  const [mode, setMode] = useState<WallpaperMode>("aurora");
  const selectClass =
    "h-9 border-b bg-background text-foreground focus-visible:outline-ring";
  return (
    <section className="grid items-center border-y py-6 md:grid-cols-[minmax(15rem,1fr)_2fr] md:gap-8 md:py-8">
      <div>
        <p className={eyebrowClass}>{item.eyebrow}</p>
        <h2 className="mt-2 font-medium text-3xl sm:text-4xl">{item.title}</h2>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </p>
        <Link
          className="mt-4 inline-flex items-center gap-2 font-medium text-sm underline decoration-border underline-offset-4 hover:decoration-current focus-visible:outline-ring"
          to="/wallpaper-lab"
          search={{ m: mode, p: palette.id }}
        >
          Launch lab <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <div>
        <FlowPreview palette={palette} mode={mode} />
        <div className="flex flex-wrap items-end justify-end gap-4">
          <div className="grid gap-1">
            <label className={eyebrowClass} htmlFor={`${controlId}-palette`}>
              Palette
            </label>
            <select
              className={selectClass}
              id={`${controlId}-palette`}
              value={palette.id}
              onChange={(event) => {
                const next = WALLPAPER_PALETTES.find(
                  (candidate) => candidate.id === event.currentTarget.value
                );
                if (next) {
                  setPalette(next);
                }
              }}
            >
              {WALLPAPER_PALETTES.map(({ id, name }) => (
                <option key={id} value={id}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-1">
            <label className={eyebrowClass} htmlFor={`${controlId}-mode`}>
              Mode
            </label>
            <select
              className={selectClass}
              id={`${controlId}-mode`}
              value={mode}
              onChange={(event) => {
                const next = WALLPAPER_MODE_IDS.find(
                  (candidate) => candidate === event.currentTarget.value
                );
                if (next) {
                  setMode(next);
                }
              }}
            >
              {WALLPAPER_MODE_IDS.map((id) => (
                <option key={id} value={id}>
                  {modeNames[id]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </section>
  );
};

export const PlaygroundCard = ({ item }: { item: PlaygroundItem }) => (
  <Link
    className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-b py-5 focus-visible:outline-ring md:grid-cols-[minmax(15rem,1fr)_2fr_auto] md:gap-x-8"
    to={item.to}
  >
    <div>
      <p className={eyebrowClass}>{item.eyebrow}</p>
      <h2 className="mt-1 font-medium text-xl sm:text-2xl">{item.title}</h2>
      <p className="mt-1 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {item.description}
      </p>
    </div>
    <ExperimentPreview
      className="col-span-2 row-start-2 h-24 md:col-span-1 md:col-start-2 md:row-start-1"
      graphic={item.graphic}
    />
    <ArrowUpRight
      aria-hidden="true"
      className="col-start-2 row-start-1 size-5 text-muted-foreground transition-[color,transform] duration-base group-hover:text-foreground motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 md:col-start-3"
    />
  </Link>
);
