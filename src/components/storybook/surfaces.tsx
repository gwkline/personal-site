import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dither } from "@/components/ui/dither";
import { PLAYGROUND_COPY, STORYBOOK_COPY } from "@/content/copy";
import { getProjectBySlug } from "@/lib/projects";
import { cn } from "@/lib/utils";

const homelab = getProjectBySlug("homelab");
const { tsPattern } = PLAYGROUND_COPY.externalItems;
const { depths, endurance, wallpaper } = PLAYGROUND_COPY.onSiteItems;

const Specimen = ({
  children,
  className,
  intent,
  name,
}: {
  children: React.ReactNode;
  className?: string;
  intent: string;
  name: string;
}) => (
  <figure className={cn("flex min-w-0 flex-col gap-3", className)}>
    <div className="grid flex-1">{children}</div>
    <figcaption className="text-muted-foreground text-xs leading-relaxed">
      <span className="mr-2 font-mono text-foreground">{name}</span>
      {intent}
    </figcaption>
  </figure>
);

/** Each card surface doing a real job, with its own anatomy. */
export const CardSurfaces = () => (
  <div className="grid gap-x-4 gap-y-8 md:grid-cols-2">
    {homelab ? (
      <Specimen
        className="md:col-span-2"
        intent={STORYBOOK_COPY.surfaces.interactive}
        name="interactive"
      >
        <Link
          aria-label={homelab.title}
          className="group/link grid rounded-xl"
          params={{ slug: homelab.slug }}
          to="/work/$slug"
        >
          <Card variant="interactive">
            <CardHeader>
              <p className="text-muted-foreground text-xs">{homelab.period}</p>
              <CardTitle variant="section">{homelab.title}</CardTitle>
              <CardAction>
                <ArrowRight className="size-5 text-muted-foreground transition-[color,transform] duration-base group-hover/link:text-foreground motion-safe:group-hover/link:translate-x-1" />
              </CardAction>
            </CardHeader>
            <CardContent className="max-w-xl text-muted-foreground leading-relaxed">
              {homelab.summary}
            </CardContent>
          </Card>
        </Link>
      </Specimen>
    ) : null}

    <Specimen intent={STORYBOOK_COPY.surfaces.default} name="default">
      <Card>
        <CardHeader>
          <CardTitle>{endurance.title}</CardTitle>
          <CardDescription>{endurance.eyebrow}</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 text-muted-foreground leading-relaxed">
          {endurance.description}
        </CardContent>
        <CardFooter>
          <Button
            nativeButton={false}
            render={<Link to="/75-hard" />}
            size="sm"
            variant="outline"
          >
            {endurance.title}
            <ArrowRight data-icon="inline-end" />
          </Button>
        </CardFooter>
      </Card>
    </Specimen>

    <Specimen intent={STORYBOOK_COPY.surfaces.elevated} name="elevated">
      <Card elevated>
        <CardHeader>
          <CardTitle>{depths.title}</CardTitle>
          <CardDescription>{depths.eyebrow}</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 text-muted-foreground leading-relaxed">
          {depths.description}
        </CardContent>
        <CardFooter>
          <Button nativeButton={false} render={<Link to="/depths" />} size="sm">
            {depths.title}
            <ArrowRight data-icon="inline-end" />
          </Button>
        </CardFooter>
      </Card>
    </Specimen>

    <Specimen
      className="md:col-span-2"
      intent={STORYBOOK_COPY.surfaces.glass}
      name="glass"
    >
      <div className="relative isolate overflow-hidden rounded-xl border p-5 [--dither-gain:1.2] hover:[--dither-gain:1.8] sm:p-10">
        <Dither from="100% 0%" strength="bold" />
        <Dither from="0% 100%" strength="bold" tone="info" />
        <Card className="max-w-md" variant="glass">
          <CardHeader>
            <CardTitle>{wallpaper.title}</CardTitle>
            <CardDescription>{wallpaper.eyebrow}</CardDescription>
          </CardHeader>
          <CardContent className="text-muted-foreground leading-relaxed">
            {wallpaper.description}
          </CardContent>
          <CardFooter>
            <Button
              nativeButton={false}
              render={<Link to="/wallpaper-lab" />}
              size="sm"
              variant="secondary"
            >
              {PLAYGROUND_COPY.wallpaperFeature.launchLabel}
              <ArrowRight data-icon="inline-end" />
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Specimen>

    <Specimen intent={STORYBOOK_COPY.surfaces.muted} name="muted">
      <Card size="sm" variant="muted">
        <CardHeader>
          <CardTitle>{tsPattern.title}</CardTitle>
          <CardDescription>{tsPattern.navDescription}</CardDescription>
        </CardHeader>
      </Card>
    </Specimen>

    <Specimen intent={STORYBOOK_COPY.surfaces.sunken} name="sunken">
      <Card size="sm" variant="sunken">
        <CardContent className="my-auto overflow-x-auto font-mono text-muted-foreground text-xs leading-relaxed">
          <p>bun run dev</p>
          <p>bun run check</p>
          <p>bun run test</p>
        </CardContent>
      </Card>
    </Specimen>
  </div>
);
