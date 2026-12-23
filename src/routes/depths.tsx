import { RegistryProvider } from "@effect/atom-react";
import { createFileRoute } from "@tanstack/react-router";

import { DepthsGame } from "@/components/depths/depths-game";

const DepthsPage = () => (
  <RegistryProvider>
    <DepthsGame />
  </RegistryProvider>
);

export const Route = createFileRoute("/depths")({
  component: DepthsPage,
  head: () => ({
    meta: [
      { title: "Depths — Gavin Kline" },
      {
        content:
          "An endless pixel-art roguelike with procedural floors, relic builds, and a public arcade leaderboard.",
        name: "description",
      },
      { content: "Depths — Gavin Kline", property: "og:title" },
      {
        content:
          "Pick a door, stack relics, and chase the public high score in an endless procedural dungeon.",
        property: "og:description",
      },
      { content: "website", property: "og:type" },
    ],
  }),
});
