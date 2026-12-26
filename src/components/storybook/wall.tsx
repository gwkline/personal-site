import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, FileText, Mail, Play } from "lucide-react";
import { useState } from "react";

import { Swatches } from "@/components/storybook/swatches";
import { useTheme } from "@/components/theme-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PLAYGROUND_COPY, SITE_META, STORYBOOK_COPY } from "@/content/copy";
import { cn } from "@/lib/utils";

const { wall } = STORYBOOK_COPY;
const THEMES = ["light", "dark", "system"] as const;
const PALETTE_TOKENS = [
  "primary",
  "info",
  "success",
  "warning",
  "destructive",
  "foreground",
  "muted",
  "raised",
];
const EASINGS = [
  { className: "ease-out", name: "ease-out" },
  { className: "ease-glide", name: "ease-glide" },
  { className: "ease-snap", name: "ease-snap" },
  { className: "ease-in-out", name: "ease-in-out" },
] as const;
const RADII = [
  { className: "rounded-xs", name: "xs" },
  { className: "rounded-md", name: "md" },
  { className: "rounded-xl", name: "xl" },
  { className: "rounded-2xl", name: "2xl" },
  { className: "rounded-full", name: "full" },
] as const;

const WallCard = ({
  children,
  className,
  title,
}: {
  children: React.ReactNode;
  className?: string;
  title?: string;
}) => (
  <div
    className={cn(
      "mb-4 break-inside-avoid space-y-4 rounded-2xl border bg-card p-5 transition-[border-color,box-shadow,translate] duration-base ease-out hover:border-foreground/20 hover:shadow-raised motion-safe:hover:-translate-y-0.5",
      className
    )}
  >
    {title ? <h2 className="text-sm">{title}</h2> : null}
    {children}
  </div>
);

const ProfileCard = () => (
  <WallCard>
    <div className="flex items-center gap-3">
      <Avatar size="lg">
        <AvatarImage alt="" src="/logo.png" />
        <AvatarFallback>GK</AvatarFallback>
      </Avatar>
      <div className="min-w-0">
        <h2 className="text-sm">{SITE_META.author}</h2>
        <p className="text-muted-foreground text-xs">{wall.profile.role}</p>
      </div>
    </div>
    <div className="grid grid-cols-2 gap-2">
      <a
        className={buttonVariants({ size: "sm" })}
        href={SITE_META.links.email}
      >
        <Mail data-icon="inline-start" />
        {wall.email}
      </a>
      <a
        className={buttonVariants({ size: "sm", variant: "outline" })}
        href={SITE_META.links.resume}
      >
        <FileText data-icon="inline-start" />
        {wall.profile.resume}
      </a>
    </div>
  </WallCard>
);

const ThemeCard = () => {
  const { setTheme, theme } = useTheme();
  return (
    <WallCard title={wall.theme.title}>
      <div className="relative grid grid-cols-3 rounded-lg bg-muted p-1">
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-1 w-[calc((100%-0.5rem)/3)] rounded-md border bg-background transition-transform duration-base ease-snap"
          style={{ transform: `translateX(${THEMES.indexOf(theme) * 100}%)` }}
        />
        {THEMES.map((option) => (
          <button
            aria-pressed={theme === option}
            className="relative rounded-md py-1.5 text-muted-foreground text-xs transition-colors aria-pressed:text-foreground"
            key={option}
            onClick={() => setTheme(option)}
            type="button"
          >
            {wall.theme.options[option]}
          </button>
        ))}
      </div>
    </WallCard>
  );
};

const TsPatternCard = () => {
  const { tsPattern } = PLAYGROUND_COPY.externalItems;
  return (
    <a
      className="group/bars block break-inside-avoid"
      href={tsPattern.href}
      rel="noopener"
      target="_blank"
    >
      <WallCard>
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-sm">{wall.tsPattern.title}</h2>
            <p className="text-muted-foreground text-xs">
              {tsPattern.title} 5.9.1
            </p>
          </div>
          <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-base motion-safe:group-hover/bars:translate-x-0.5 motion-safe:group-hover/bars:-translate-y-0.5" />
        </div>
        {wall.tsPattern.rows.map((row) => (
          <div className="space-y-1.5" key={row.label}>
            <div className="flex justify-between gap-3 text-xs">
              <span className="text-muted-foreground">{row.label}</span>
              <span className="font-mono tabular-nums">−{row.value}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-fill-2">
              <div
                className="h-full origin-left rounded-full bg-info transition-transform duration-reveal ease-out motion-safe:scale-x-90 motion-safe:group-hover/bars:scale-x-100 motion-safe:group-focus-visible/bars:scale-x-100"
                style={{ width: `${row.value}%` }}
              />
            </div>
          </div>
        ))}
      </WallCard>
    </a>
  );
};

const MotionCard = () => {
  const [played, setPlayed] = useState(false);
  return (
    <WallCard>
      <div className="flex items-center justify-between">
        <h2 className="text-sm">{wall.motion.title}</h2>
        <Button
          onClick={() => setPlayed((value) => !value)}
          size="xs"
          variant="outline"
        >
          <Play data-icon="inline-start" />
          {wall.motion.replay}
        </Button>
      </div>
      {EASINGS.map((easing) => (
        <div className="space-y-1.5" key={easing.name}>
          <p className="font-mono text-muted-foreground text-nano">
            {easing.name}
          </p>
          <div className="relative h-3 rounded-full bg-fill-2">
            <span
              className={cn(
                "absolute top-0 size-3 rounded-full bg-primary transition-[left] duration-reveal",
                easing.className,
                played ? "left-[calc(100%-0.75rem)]" : "left-0"
              )}
            />
          </div>
        </div>
      ))}
    </WallCard>
  );
};

const RadiusCard = () => {
  const [radius, setRadius] = useState<(typeof RADII)[number]>(RADII[3]);
  return (
    <WallCard title={wall.radius.title}>
      <div
        className={cn(
          "mx-auto size-24 border border-primary/50 bg-primary/10 transition-[border-radius] duration-slow ease-snap",
          radius.className
        )}
      />
      <div className="flex justify-between gap-1">
        {RADII.map((option) => (
          <Button
            aria-pressed={option.name === radius.name}
            className="aria-pressed:bg-muted aria-pressed:text-foreground"
            key={option.name}
            onClick={() => setRadius(option)}
            size="xs"
            variant="ghost"
          >
            {option.name}
          </Button>
        ))}
      </div>
    </WallCard>
  );
};

const HelloCard = () => {
  const [message, setMessage] = useState("");
  const query = `subject=${encodeURIComponent(wall.say.subject)}&body=${encodeURIComponent(message)}`;
  return (
    <WallCard title={wall.say.title}>
      <div className="space-y-2">
        <Label htmlFor="story-hello">{wall.say.label}</Label>
        <Textarea
          id="story-hello"
          onChange={(event) => setMessage(event.target.value)}
          placeholder={wall.say.placeholder}
          rows={3}
          value={message}
        />
      </div>
      <a
        className={buttonVariants({
          className: "w-full",
          size: "sm",
          variant: "secondary",
        })}
        href={`${SITE_META.links.email}?${query}`}
      >
        {wall.say.action}
      </a>
    </WallCard>
  );
};

const PlaygroundLinksCard = () => {
  const { depths, endurance, wallpaper } = PLAYGROUND_COPY.onSiteItems;
  const links = [
    { item: wallpaper, to: "/wallpaper-lab" },
    { item: endurance, to: "/75-hard" },
    { item: depths, to: "/depths" },
  ] as const;
  return (
    <WallCard title={PLAYGROUND_COPY.title}>
      <ul className="-mx-2 -mb-2">
        {links.map(({ item, to }) => (
          <li key={to}>
            <Link
              className="group/row flex items-center justify-between gap-3 rounded-lg p-2 transition-colors hover:bg-fill-1"
              to={to}
            >
              <span className="min-w-0">
                <span className="block text-sm">{item.title}</span>
                <span className="block text-muted-foreground text-xs">
                  {item.navDescription}
                </span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-base ease-snap motion-safe:group-hover/row:translate-x-1" />
            </Link>
          </li>
        ))}
      </ul>
    </WallCard>
  );
};

const PaletteCard = () => (
  <WallCard title={wall.palette.title}>
    <Swatches className="grid-cols-4" tokens={PALETTE_TOKENS} />
  </WallCard>
);

/** A masonry wall of working compositions built from the primitives below. */
export const StoryWall = () => (
  <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 xl:columns-4">
    <ProfileCard />
    <ThemeCard />
    <TsPatternCard />
    <MotionCard />
    <RadiusCard />
    <PaletteCard />
    <HelloCard />
    <PlaygroundLinksCard />
  </div>
);
