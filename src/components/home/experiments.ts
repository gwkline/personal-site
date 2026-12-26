import { PLAYGROUND_COPY } from "@/content/copy";
import { playgroundItems } from "@/lib/playground";
import type {
  PlaygroundGraphic,
  PlaygroundItem,
  PlaygroundRoute,
} from "@/lib/playground";

export type ExperimentGraphic = PlaygroundGraphic | "narrowing";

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

const tsPattern: Experiment = {
  ...PLAYGROUND_COPY.externalItems.tsPattern,
  graphic: "narrowing",
};

const featured: readonly Experiment[] = [
  ...onSite("wallpaper"),
  tsPattern,
  ...onSite("depths"),
  ...onSite("endurance"),
];

export const HOME_EXPERIMENTS = featured;

export const PLAYGROUND_EXPERIMENTS: readonly Experiment[] = [
  ...featured,
  ...onSite("storybook"),
];
