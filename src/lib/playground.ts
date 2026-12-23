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

export const playgroundItems: readonly PlaygroundItem[] = [
  {
    accent: "info",
    description:
      "Shape flowing light, ASCII waves, and virtual glass into a live wallpaper you can export.",
    eyebrow: "Interactive · WebGL",
    graphic: "wallpaper",
    navDescription:
      "WebGL shader studio for flowing light, glass, and interference.",
    title: "Wallpaper Lab",
    to: "/wallpaper-lab",
  },
  {
    accent: "primary",
    description:
      "75 days of discipline and marathon prep, plotted mile by mile across New York.",
    eyebrow: "July–September 2026",
    graphic: "endurance",
    navDescription: "75-day training log along the NYC Marathon course.",
    title: "75 Hard",
    to: "/75-hard",
  },
  {
    accent: "amber",
    description:
      "Pick a door, stack relics, and push an endless procedural dungeon as far as you can.",
    eyebrow: "Playable · Endless",
    graphic: "depths",
    navDescription:
      "Endless pixel-art roguelike with relic builds and a live leaderboard.",
    title: "Depths",
    to: "/depths",
  },
  {
    accent: "info",
    description:
      "Every component, token, and interaction state powering this site, live in one place.",
    eyebrow: "Reference · Living docs",
    graphic: "storybook",
    navDescription:
      "Live gallery of the components and tokens behind this site.",
    title: "Storybook",
    to: "/storybook",
  },
];
