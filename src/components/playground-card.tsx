import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, RefreshCw } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { WALLPAPER_PALETTES } from "@/components/wallpaper/wallpaper-types";
import type { WallpaperPalette } from "@/components/wallpaper/wallpaper-types";
import type { PlaygroundItem } from "@/lib/playground";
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
  item: PlaygroundItem;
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
            render={<Link to={item.to} search={{ p: palette.id }} />}
            className="bg-foreground text-background hover:bg-foreground/90"
            size="lg"
          >
            Launch lab <ArrowRight />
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

export const PlaygroundCard = ({
  className,
  compact = false,
  item,
}: {
  className?: string;
  compact?: boolean;
  item: PlaygroundItem;
}) => {
  if (!compact && item.graphic === "wallpaper") {
    return <WallpaperFeature item={item} className={className} />;
  }
  const Heading = compact ? "h3" : "h2";
  return (
    <Link
      className={cn(
        "group block border-t py-5 transition-colors duration-base hover:border-foreground/50 focus-visible:outline-ring md:py-6",
        className
      )}
      to={item.to}
    >
      <div className="flex items-center justify-between gap-4">
        <Heading className="font-medium text-xl sm:text-2xl">
          {item.title}
        </Heading>
        <ArrowUpRight className="size-5 text-muted-foreground transition-[color,transform] duration-base group-hover:text-foreground motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
      </div>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        {item.description}
      </p>
    </Link>
  );
};
