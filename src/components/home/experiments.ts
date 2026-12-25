import { PLAYGROUND_COPY } from "@/content/copy";
import { playgroundItems } from "@/lib/playground";
import type {
  PlaygroundGraphic,
  PlaygroundItem,
  PlaygroundRoute,
} from "@/lib/playground";

export type ExperimentGraphic = PlaygroundGraphic | "homelab" | "narrowing";

/** A row on Home or the Playground: a route on this site, or a repo off it. */
export type Experiment = Pick<
  PlaygroundItem,
  "description" | "eyebrow" | "navDescription" | "title"
> & { graphic: ExperimentGraphic } & (
    | { href: string; to?: never }
    | { href?: never; to: PlaygroundRoute }
  );

const onSite = (graphic: PlaygroundGraphic): Experiment[] =>
  playgroundItems.filter((item) => item.graphic === graphic);

const homelab: Experiment = {
  ...PLAYGROUND_COPY.externalItems.homelab,
  graphic: "homelab",
};

const tsPattern: Experiment = {
  ...PLAYGROUND_COPY.externalItems.tsPattern,
  graphic: "narrowing",
};

const featured: readonly Experiment[] = [
  ...onSite("wallpaper"),
  homelab,
  tsPattern,
  ...onSite("depths"),
];

export const HOME_EXPERIMENTS = featured;

export const PLAYGROUND_EXPERIMENTS: readonly Experiment[] = [
  ...featured,
  ...onSite("endurance"),
  ...onSite("storybook"),
];
