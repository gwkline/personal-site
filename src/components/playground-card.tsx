import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { lazy, Suspense, useId, useState } from "react";
import type { CSSProperties } from "react";

import { ExperimentLink } from "@/components/home/experiment-link";
import { ExperimentPreview } from "@/components/home/experiment-previews";
import type { Experiment } from "@/components/home/experiments";
import {
  getWallpaperControlDefaults,
  WALLPAPER_QUERY_DEFAULTS,
} from "@/components/wallpaper/wallpaper-query";
import {
  WALLPAPER_MODE_IDS,
  WALLPAPER_MODE_NAMES,
  WALLPAPER_PALETTES,
} from "@/components/wallpaper/wallpaper-types";
import type {
  WallpaperMode,
  WallpaperPalette,
} from "@/components/wallpaper/wallpaper-types";
import { PLAYGROUND_COPY } from "@/content/copy";

const eyebrowClass =
  "font-mono text-micro uppercase tracking-eyebrow text-muted-foreground";

const WallpaperCanvas = lazy(async () => {
  const module = await import("@/components/wallpaper/wallpaper-canvas");
  return { default: module.WallpaperCanvas };
});

const strands = Array.from({ length: 96 }, (_, index) => {
  const t = index / 95;
  return `M-50 ${280 + t * 260} C260 ${480 - t * 410} 350 ${-140 + t * 730} 630 ${162 + t * 128} S940 ${490 - t * 680} 1270 ${-70 + t * 370}`;
});

const FlowPreview = ({ palette }: { palette: WallpaperPalette }) => {
  const id = useId();
  const [base, mid, highlight, light] = palette.colors;
  return (
    <svg
      aria-hidden="true"
      className="absolute inset-0 size-full"
      viewBox="0 0 1200 420"
      preserveAspectRatio="xMidYMid meet"
      style={
        {
          "--flow-base": base,
          "--flow-highlight": highlight,
          "--flow-light": light,
          "--flow-mid": mid,
        } as CSSProperties
      }
    >
      <defs>
        <linearGradient id={id}>
          <stop className="[stop-color:color-mix(in_oklab,var(--flow-mid)_60%,var(--flow-base))] dark:[stop-color:var(--flow-mid)]" />
          <stop
            offset=".35"
            className="[stop-color:color-mix(in_oklab,var(--flow-highlight)_78%,var(--flow-base))] dark:[stop-color:var(--flow-highlight)]"
          />
          <stop
            offset=".55"
            className="[stop-color:color-mix(in_oklab,var(--flow-mid)_65%,var(--flow-base))] dark:[stop-color:var(--flow-light)]"
          />
          <stop offset=".75" className="[stop-color:var(--flow-mid)]" />
          <stop offset="1" className="[stop-color:var(--flow-highlight)]" />
        </linearGradient>
        <radialGradient id={`${id}-fade`} r=".52">
          <stop offset=".28" className="[stop-color:var(--foreground)]" />
          <stop offset="1" stopOpacity="0" />
        </radialGradient>
        <mask id={`${id}-mask`} className="[mask-type:alpha]">
          <rect width="1200" height="420" fill={`url(#${id}-fade)`} />
        </mask>
        <filter id={`${id}-blur`} x="-25%" y="-50%" width="150%" height="200%">
          <feGaussianBlur stdDeviation="26" />
        </filter>
      </defs>
      <g stroke={`url(#${id})`} fill="none" mask={`url(#${id}-mask)`}>
        <path
          d={strands[48]}
          filter={`url(#${id}-blur)`}
          strokeWidth="65"
          className="opacity-20 dark:opacity-60"
        />
        <g className="[stroke-width:1.65] dark:opacity-90 dark:[stroke-width:1.2]">
          {strands.map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </g>
    </svg>
  );
};

const WallpaperPreview = ({
  mode,
  palette,
}: {
  mode: WallpaperMode;
  palette: WallpaperPalette;
}) => (
  <div className="relative aspect-[2/1] md:aspect-auto md:min-h-64">
    {mode === WALLPAPER_QUERY_DEFAULTS.mode ? (
      <FlowPreview palette={palette} />
    ) : (
      <div className="absolute inset-0">
        <Suspense fallback={null}>
          <WallpaperCanvas
            className="mask-[radial-gradient(ellipse_at_center,var(--foreground)_12%,transparent_69%)] invert hue-rotate-180 dark:filter-none"
            config={{
              ...getWallpaperControlDefaults(mode),
              ecoMode: true,
              isPaused: true,
              mode,
              palette,
              seed: WALLPAPER_QUERY_DEFAULTS.seed,
            }}
            preview
          />
        </Suspense>
      </div>
    )}
  </div>
);

export const WallpaperFeature = ({ item }: { item: Experiment }) => {
  const controlId = useId();
  const [palette, setPalette] = useState(WALLPAPER_PALETTES[0]);
  const [mode, setMode] = useState<WallpaperMode>(
    WALLPAPER_QUERY_DEFAULTS.mode
  );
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
          {PLAYGROUND_COPY.wallpaperFeature.launchLabel}{" "}
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </div>
      <div>
        <WallpaperPreview palette={palette} mode={mode} />
        <div className="flex flex-wrap items-end justify-end gap-4">
          <div className="grid gap-1">
            <label className={eyebrowClass} htmlFor={`${controlId}-palette`}>
              {PLAYGROUND_COPY.wallpaperFeature.paletteLabel}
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
              {PLAYGROUND_COPY.wallpaperFeature.modeLabel}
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
                  {WALLPAPER_MODE_NAMES[id]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </section>
  );
};

export const PlaygroundCard = ({ item }: { item: Experiment }) => (
  <ExperimentLink
    className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 border-b py-5 focus-visible:outline-ring md:grid-cols-[minmax(15rem,1fr)_2fr_auto] md:gap-x-8"
    item={item}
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
  </ExperimentLink>
);
