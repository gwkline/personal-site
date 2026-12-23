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
      "Turn flowing light, type, and glass into a wallpaper you can take with you.",
    eyebrow: "Interactive · WebGL",
    graphic: "wallpaper",
    navDescription:
      "Compose living backdrops with type, glass, and interference.",
    title: "Wallpaper Lab",
    to: "/wallpaper-lab",
  },
  {
    accent: "primary",
    description: "My 75-day training log, mapped onto the NYC Marathon course.",
    eyebrow: "July–September 2026",
    graphic: "endurance",
    navDescription: "My 75-day training log for the NYC Marathon.",
    title: "75 Hard",
    to: "/75-hard",
  },
  {
    accent: "amber",
    description:
      "Choose a door, collect relics, and see how far you can get in an endless dungeon.",
    eyebrow: "Playable · Endless",
    graphic: "depths",
    navDescription:
      "An endless procedural dungeon with relic builds and arcade scores.",
    title: "Depths",
    to: "/depths",
  },
  {
    accent: "info",
    description:
      "Try the components, colors, and interaction states behind this site.",
    eyebrow: "Reference · Living docs",
    graphic: "storybook",
    navDescription:
      "A living gallery for dialing in components, variants, and tokens.",
    title: "Storybook",
    to: "/storybook",
  },
];
