import { PLAYGROUND_COPY } from "@/content/copy";

export type PlaygroundAccent = "amber" | "info" | "primary";

export type PlaygroundGraphic =
  | "depths"
  | "endurance"
  | "storybook"
  | "wallpaper";

export type PlaygroundRoute =
  | "/75-hard"
  | "/depths"
  | "/storybook"
  | "/wallpaper-lab";

export interface PlaygroundItem {
  accent: PlaygroundAccent;
  description: string;
  eyebrow: string;
  graphic: PlaygroundGraphic;
  navDescription: string;
  title: string;
  to: PlaygroundRoute;
}

const { depths, endurance, storybook, wallpaper } = PLAYGROUND_COPY.onSiteItems;

export const playgroundItems: readonly PlaygroundItem[] = [
  {
    accent: "info",
    ...wallpaper,
    graphic: "wallpaper",
    to: "/wallpaper-lab",
  },
  {
    accent: "primary",
    ...endurance,
    graphic: "endurance",
    to: "/75-hard",
  },
  {
    accent: "amber",
    ...depths,
    graphic: "depths",
    to: "/depths",
  },
  {
    accent: "info",
    ...storybook,
    graphic: "storybook",
    to: "/storybook",
  },
];
