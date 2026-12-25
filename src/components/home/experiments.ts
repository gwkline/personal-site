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
  description:
    "A k3s cluster on old servers, described in one repo. Green builds of main deploy themselves as signed images, secrets sync from 1Password, and a read-only console watches it.",
  eyebrow: "Open source · Kubernetes",
  graphic: "homelab",
  href: "https://github.com/gwkline/homelab",
  navDescription: "A self-deploying k3s cluster on old servers.",
  title: "Homelab",
};

const tsPattern: Experiment = {
  description:
    "My type-checking work, shipped in ts-pattern 5.9.1. Exhaustive matches on large literal unions need 69–82% fewer type instantiations, discriminated unions 35%.",
  eyebrow: "Open source · TypeScript",
  graphic: "narrowing",
  href: "https://github.com/gvergnaud/ts-pattern/releases/tag/v5.9.1",
  navDescription: "Faster exhaustive matching, shipped in 5.9.1.",
  title: "ts-pattern",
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
