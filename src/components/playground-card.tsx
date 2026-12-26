import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, RefreshCw } from "lucide-react";
import { useId, useState } from "react";

import { ExperimentLink } from "@/components/home/experiment-link";
import type { Experiment } from "@/components/home/experiments";
import { Button } from "@/components/ui/button";
import { WALLPAPER_PALETTES } from "@/components/wallpaper/wallpaper-types";
import type { WallpaperPalette } from "@/components/wallpaper/wallpaper-types";
import { PLAYGROUND_COPY } from "@/content/copy";
import { cn } from "@/lib/utils";

// A vector study of the Lab's flow effect, without starting WebGL on the index.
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
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
          <stop stopColor={base} />
          <stop offset=".32" stopColor={mid} />
          <stop offset=".53" stopColor={light} />
          <stop offset=".68" stopColor={highlight} />
          <stop offset=".92" stopColor={mid} />
          <stop offset="1" stopColor={highlight} />
        </linearGradient>
        <filter id={`${id}-blur`} x="-25%" y="-50%" width="150%" height="200%">
          <feGaussianBlur stdDeviation="36" />
        </filter>
      </defs>
      <rect width="1200" height="420" fill={base} />
      <g stroke={`url(#${id})`} fill="none">
        <path
          d={strands[48]}
          filter={`url(#${id}-blur)`}
          strokeWidth="80"
          opacity=".7"
        />
        {strands.map((d) => (
          <path key={d} d={d} strokeWidth="1.2" />
        ))}
      </g>
    </svg>
  );
};

const WallpaperFeature = ({
  item,
  className,
}: {
  item: Experiment;
  className?: string;
}) => {
  const [index, setIndex] = useState(0);
  const palette = WALLPAPER_PALETTES[index];
  return (
    <section
      className={cn(
        "dark relative isolate flex flex-col justify-end overflow-hidden rounded-xl bg-background text-foreground md:min-h-96 lg:min-h-[26rem]",
        className
      )}
    >
      <div className="absolute inset-x-0 top-0 -z-10 h-64 md:h-full">
        <FlowPreview palette={palette} />
        <div className="absolute inset-0 bg-linear-to-t from-background via-background/0 to-transparent md:bg-linear-to-r md:via-background/30 md:to-transparent" />
      </div>
      <div className="px-5 pt-52 pb-6 sm:p-10 sm:pt-52 md:p-12">
        <h2 className="font-medium text-3xl sm:text-5xl">{item.title}</h2>
        <p className="mt-3 max-w-xs text-sm leading-relaxed text-foreground/80 sm:text-base">
          {item.description}
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
          <Button
            nativeButton={false}
            render={
              <Link
                search={{ p: palette.id }}
                to={item.to ?? "/wallpaper-lab"}
              />
            }
            className="bg-foreground text-background hover:bg-foreground/90"
            size="lg"
          >
            {PLAYGROUND_COPY.wallpaperFeature.launchLabel} <ArrowRight />
          </Button>
          <Button
            aria-label={`Switch palette. Current: ${palette.name}`}
            onClick={() =>
              setIndex((current) => (current + 1) % WALLPAPER_PALETTES.length)
            }
            className="border-foreground/15 bg-background/75 px-2.5 backdrop-blur-md"
            variant="outline"
            size="lg"
          >
            <span className="flex -space-x-1" aria-hidden="true">
              {palette.colors.slice(1).map((color) => (
                <span
                  key={color}
                  className="size-3 rounded-full ring-1 ring-background/30"
                  style={{ backgroundColor: color }}
                />
              ))}
            </span>
            <span aria-live="polite" className="text-xs">
              {palette.name}
            </span>
            <RefreshCw className="size-3.5" />
          </Button>
        </div>
      </div>
    </section>
  );
};

const TrackPreview = () => (
  <g transform="rotate(-18 200 100)">
    <defs>
      <linearGradient id="track" x2="1" y2=".6">
        <stop className="[stop-color:var(--background)]" />
        <stop offset=".5" className="[stop-color:var(--destructive)]" />
        <stop offset=".9" className="[stop-color:var(--primary)]" />
      </linearGradient>
      <pattern id="finish" width="18" height="18" patternUnits="userSpaceOnUse">
        <path d="M0 0H9V9H0ZM9 9H18V18H9Z" className="fill-foreground" />
      </pattern>
    </defs>
    <rect x="-100" y="-125" width="600" height="450" fill="url(#track)" />
    <path
      d="M-100 -6H500M-100 47H500M-100 153H500M-100 206H500"
      fill="none"
      className="stroke-foreground/70"
      strokeWidth="2"
    />
    <path
      d="M-100 20H500M-100 180H500"
      className="stroke-foreground/40"
      strokeDasharray="24 16"
      strokeWidth="2"
    />
    <rect x="270" y="-120" width="27" height="430" fill="url(#finish)" />
    <path
      d="M264 -120V320M303 -120V320"
      className="stroke-foreground"
      strokeWidth="2"
    />
    <g transform="translate(128 63) skewX(-13)" className="fill-foreground">
      <path d="M0 0H58V15L32 74H10L38 17H0ZM68 0H123V16H85V28H106Q124 28 124 46V55Q124 74 105 74H83Q65 74 65 56V51H85V57H104V43H68Z" />
      <path
        d="M-90 0H-8V3H-90ZM-60 9H-8V13H-60ZM-36 19H-8V21H-36Z"
        opacity=".6"
      />
    </g>
    <g className="transition-transform duration-reveal ease-in-out motion-safe:group-hover:translate-x-[238px] motion-safe:group-focus-visible:translate-x-[238px]">
      <path d="M6 153L90 150V156Z" className="fill-foreground/70" />
      <circle cx="90" cy="153" r="14" className="fill-foreground/25" />
      <circle
        cx="90"
        cy="153"
        r="7"
        className="fill-foreground stroke-destructive"
        strokeWidth="2"
      />
    </g>
  </g>
);

const DepthsPreview = () => (
  <g transform="scale(4)" shapeRendering="crispEdges">
    <style>{`
      @keyframes torch-flicker {
        25% { transform: skewX(-8deg) scaleY(1.2); }
        50% { transform: skewX(6deg) scaleY(.85); }
        75% { transform: skewX(10deg) scaleY(1.1); }
      }
    `}</style>
    <defs>
      <pattern id="bricks" width="12" height="8" patternUnits="userSpaceOnUse">
        <path
          d="M0 0H11V3H0ZM0 4H5V7H0ZM6 4H12V7H6Z"
          className="fill-chart-5/10"
        />
      </pattern>
      <radialGradient id="portal">
        <stop className="[stop-color:var(--warning)]" />
        <stop offset=".45" className="[stop-color:var(--primary)]" />
        <stop offset="1" className="[stop-color:var(--destructive)]" />
      </radialGradient>
    </defs>
    <rect width="100" height="50" fill="url(#bricks)" />
    <circle cx="50" cy="25" r="38" fill="url(#portal)" opacity=".12" />
    <path
      d="M37 38V17H40V13H44V10H56V13H60V17H63V38Z"
      className="fill-background stroke-chart-5/40"
      strokeWidth="2"
    />
    <path d="M41 38V19H43V16H46V14H54V16H57V19H59V38Z" fill="url(#portal)" />
    <path d="M46 37V25H48V22H52V25H54V37Z" className="fill-warning" />
    <path d="M0 37H100V50H0Z" className="fill-background" />
    {[0, 1, 2, 3].map((step) => (
      <rect
        key={step}
        x={32 - 4 * step}
        y={37 + 4 * step}
        width={36 + 8 * step}
        height="2"
        className="fill-primary"
        opacity={0.85 - step * 0.2}
      />
    ))}
    {[24, 76].map((x) => (
      <g key={x} transform={`translate(${x} 23)`}>
        <circle
          r="10"
          fill="url(#portal)"
          className="origin-center opacity-20 [transform-box:fill-box] transition-[opacity,scale] duration-slow motion-safe:group-hover:scale-125 motion-safe:group-hover:opacity-35 motion-safe:group-focus-visible:scale-125 motion-safe:group-focus-visible:opacity-35"
        />
        <path d="M-3 3H3V6H1V11H-1V6H-3Z" className="fill-background" />
        <g
          className={cn(
            "origin-bottom [transform-box:fill-box] motion-safe:group-hover:animate-[torch-flicker_var(--transition-duration-reveal)_steps(2)_6] motion-safe:group-focus-visible:animate-[torch-flicker_var(--transition-duration-reveal)_steps(2)_6]",
            x === 76 && "[animation-direction:reverse]"
          )}
        >
          <path d="M-2 3V-1H-1V-3H1V-6H2V-1H3V3Z" className="fill-primary" />
          <path d="M-1 3V0H1V-1H2V3Z" className="fill-warning" />
        </g>
      </g>
    ))}
    <circle
      cx="50"
      cy="31"
      r="11"
      fill="url(#portal)"
      className="opacity-0 transition-opacity duration-slow motion-safe:group-hover:opacity-60 motion-safe:group-focus-visible:opacity-60"
    />
    <path
      d="M47 27H53V32H54V37H51V35H49V37H46V32H47Z"
      className="fill-background"
    />
    <path
      d="M48 29H52V31H48Z"
      className="fill-warning transition-colors duration-base group-hover:fill-foreground group-focus-visible:fill-foreground"
    />
    <path d="M47 32H53V35H47Z" className="fill-destructive" />
  </g>
);

const StorybookPreview = () => (
  <g>
    <defs>
      <linearGradient id="studio" x1="0" y1="1" x2="1" y2="0">
        <stop className="[stop-color:var(--background)]" />
        <stop offset=".65" className="[stop-color:var(--info)]" />
        <stop offset="1" className="[stop-color:var(--chart-5)]" />
      </linearGradient>
    </defs>
    <rect width="400" height="200" fill="url(#studio)" />
    <g transform="rotate(-12 200 100)">
      <g className="stroke-foreground/30" strokeDasharray="3 4">
        <path d="M-50 40H450M-50 160H450M109 -80V280M291 -80V280" />
      </g>
      <rect
        x="109"
        y="40"
        width="182"
        height="120"
        rx="16"
        className="fill-card stroke-foreground/50"
      />
      {[
        "fill-chart-5",
        "fill-info",
        "fill-success",
        "fill-warning",
        "fill-primary",
      ].map((color, i) => (
        <circle
          key={color}
          cx={138 + i * 31}
          cy="70"
          r="12"
          className={color}
        />
      ))}
      <circle
        cx="169"
        cy="70"
        r="15"
        fill="none"
        className="stroke-foreground transition-transform duration-base ease-glide motion-safe:group-hover:-translate-x-[31px] motion-safe:group-focus-visible:-translate-x-[31px]"
        strokeWidth="2"
      />
      <rect
        x="126"
        y="98"
        width="58"
        height="6"
        rx="3"
        className="fill-foreground/60"
      />
      <rect
        x="126"
        y="118"
        width="77"
        height="6"
        rx="3"
        className="fill-foreground/30"
      />
      <rect
        x="126"
        y="136"
        width="63"
        height="6"
        rx="3"
        className="fill-foreground/30"
      />
      <rect
        x="222"
        y="102"
        width="54"
        height="32"
        rx="16"
        className="fill-info transition-colors duration-base motion-safe:group-hover:fill-chart-5 motion-safe:group-focus-visible:fill-chart-5"
      />
      <circle
        cx="260"
        cy="118"
        r="12"
        className="fill-foreground transition-transform duration-base ease-snap motion-safe:group-hover:-translate-x-[22px] motion-safe:group-focus-visible:-translate-x-[22px]"
      />
      <path
        d="M268 126L306 159L285 160L277 178Z"
        className="origin-center fill-foreground stroke-background [transform-box:fill-box] transition-transform duration-base ease-out motion-safe:group-hover:scale-90 motion-safe:group-focus-visible:scale-90"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </g>
  </g>
);

const HOMELAB_CARD_BAR_WIDTHS = [48, 34, 54] as const;

const HomelabCardPreview = () => (
  <g>
    <defs>
      <linearGradient id="homelab-bg" x1="0" y1="0" x2="1" y2="1">
        <stop className="[stop-color:var(--background)]" />
        <stop offset=".6" className="[stop-color:var(--sunken)]" />
        <stop
          offset="1"
          className="[stop-color:var(--info)]"
          stopOpacity=".28"
        />
      </linearGradient>
    </defs>
    <rect width="400" height="200" fill="url(#homelab-bg)" />
    <path
      d="M0 40H400M0 80H400M0 120H400M0 160H400M80 0V200M160 0V200M240 0V200M320 0V200"
      className="stroke-foreground/5"
    />
    <path
      d="M92 56H308M92 56V78M200 56V78M308 56V78"
      fill="none"
      className="stroke-foreground/25"
      strokeWidth="2"
    />
    <path
      d="M92 56H308"
      fill="none"
      pathLength="1"
      className="stroke-info [stroke-dasharray:1] [stroke-dashoffset:1] transition-[stroke-dashoffset] duration-reveal ease-in-out motion-safe:group-hover:[stroke-dashoffset:0] motion-safe:group-focus-visible:[stroke-dashoffset:0]"
      strokeWidth="2.5"
    />
    <rect
      x="136"
      y="20"
      width="128"
      height="26"
      rx="8"
      className="fill-card stroke-foreground/25"
    />
    <circle cx="152" cy="33" r="4" className="fill-info" />
    <rect
      x="164"
      y="30"
      width="52"
      height="6"
      rx="3"
      className="fill-foreground/65"
    />
    <rect
      x="224"
      y="30"
      width="26"
      height="6"
      rx="3"
      className="fill-success/70"
    />
    {[48, 156, 264].map((x, index) => (
      <g key={x} transform={`translate(${x} 78)`}>
        <rect
          width="88"
          height="96"
          rx="12"
          className="fill-card stroke-foreground/25 transition-colors duration-base group-hover:stroke-info/60 group-focus-visible:stroke-info/60"
        />
        <circle cx="16" cy="18" r="3.5" className="fill-success" />
        <rect
          x="28"
          y="15"
          width="44"
          height="5"
          rx="2.5"
          className="fill-foreground/50"
        />
        {[36, 52, 68].map((y, row) => (
          <g key={y}>
            <rect
              x="12"
              y={y}
              width="64"
              height="7"
              rx="3.5"
              className="fill-fill-2"
            />
            <rect
              x="12"
              y={y}
              width={HOMELAB_CARD_BAR_WIDTHS[row]}
              height="7"
              rx="3.5"
              className={cn(
                "origin-left [transform-box:fill-box] transition-transform duration-slow ease-out",
                row === 0 ? "fill-info" : "fill-foreground/35",
                index === 1 && row === 1 && "fill-primary",
                "scale-x-75 motion-safe:group-hover:scale-x-100 motion-safe:group-focus-visible:scale-x-100"
              )}
            />
          </g>
        ))}
      </g>
    ))}
  </g>
);

const NarrowingCardPreview = () => (
  <g>
    <defs>
      <linearGradient id="ts-bg" x1="0" y1="1" x2="1" y2="0">
        <stop className="[stop-color:var(--background)]" />
        <stop offset=".65" className="[stop-color:var(--sunken)]" />
        <stop
          offset="1"
          className="[stop-color:var(--primary)]"
          stopOpacity=".25"
        />
      </linearGradient>
    </defs>
    <rect width="400" height="200" fill="url(#ts-bg)" />
    <path
      d="M54 58V154M54 96H82M54 125H82M54 154H82"
      fill="none"
      className="stroke-foreground/20"
      strokeWidth="2"
    />
    <rect
      x="38"
      y="24"
      width="324"
      height="32"
      rx="8"
      className="fill-card stroke-foreground/25"
    />
    {[0, 1, 2, 3, 4, 5, 6].map((slot) => (
      <rect
        key={slot}
        x={50 + slot * 44}
        y="34"
        width="34"
        height="12"
        rx="4"
        className={cn(
          "transition-opacity duration-base",
          slot === 2
            ? "fill-info"
            : "fill-foreground/25 group-hover:opacity-35 group-focus-visible:opacity-35"
        )}
      />
    ))}
    {[
      { active: false, width: 226, y: 84 },
      { active: false, width: 168, y: 113 },
      { active: true, width: 108, y: 142 },
    ].map((row) => (
      <g key={row.y}>
        <rect
          x="82"
          y={row.y}
          width={row.width}
          height="22"
          rx="6"
          className={cn(
            "transition-opacity duration-base",
            row.active
              ? "fill-info/20 stroke-info"
              : "fill-card stroke-foreground/20 group-hover:opacity-40 group-focus-visible:opacity-40"
          )}
        />
        <rect
          x="94"
          y={row.y + 8}
          width={row.width - 24}
          height="6"
          rx="3"
          className={cn(
            "origin-left [transform-box:fill-box] transition-transform duration-slow ease-out",
            row.active
              ? "fill-info"
              : "fill-foreground/35 motion-safe:group-hover:scale-x-50 motion-safe:group-focus-visible:scale-x-50"
          )}
        />
      </g>
    ))}
    <g className="transition-transform duration-base ease-out motion-safe:group-hover:-translate-x-2 motion-safe:group-focus-visible:-translate-x-2">
      <rect
        x="282"
        y="138"
        width="80"
        height="30"
        rx="8"
        className="fill-primary/20 stroke-primary"
      />
      <rect
        x="298"
        y="150"
        width="48"
        height="6"
        rx="3"
        className="fill-primary"
      />
    </g>
  </g>
);

const previews = {
  depths: DepthsPreview,
  endurance: TrackPreview,
  homelab: HomelabCardPreview,
  narrowing: NarrowingCardPreview,
  storybook: StorybookPreview,
};

export const PlaygroundCard = ({
  className,
  compact = false,
  item,
}: {
  className?: string;
  compact?: boolean;
  item: Experiment;
}) => {
  if (!compact && item.graphic === "wallpaper") {
    return <WallpaperFeature item={item} className={className} />;
  }
  const Heading = compact ? "h3" : "h2";
  const Preview = item.graphic === "wallpaper" ? null : previews[item.graphic];
  return (
    <ExperimentLink
      className={cn(
        "group block min-w-0 focus-visible:outline-ring",
        compact && "border-t py-5",
        className
      )}
      item={item}
    >
      {!compact && Preview && (
        <div className="dark mb-4 overflow-hidden rounded-xl bg-background">
          <svg
            aria-hidden="true"
            className="w-full transition-transform duration-slow ease-out motion-safe:group-hover:scale-105 motion-safe:group-focus-visible:scale-105"
            viewBox="0 0 400 200"
          >
            <Preview />
          </svg>
        </div>
      )}
      <div className="flex items-center justify-between gap-4">
        <Heading className="font-medium text-xl sm:text-2xl">
          {item.title}
        </Heading>
        <ArrowUpRight className="size-5 text-muted-foreground transition-[color,transform] duration-base group-hover:text-foreground motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
      </div>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {item.description}
      </p>
    </ExperimentLink>
  );
};
