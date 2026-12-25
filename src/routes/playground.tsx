import { createFileRoute } from "@tanstack/react-router";

import { PLAYGROUND_EXPERIMENTS } from "@/components/home/experiments";
import { pageTitleVariants } from "@/components/page-header";
import { PlaygroundCard, WallpaperFeature } from "@/components/playground-card";

const PlaygroundPage = () => (
  <div>
    <h1 className={pageTitleVariants()}>Playground</h1>
    <div className="mt-6 sm:mt-9">
      {PLAYGROUND_EXPERIMENTS.map((item) =>
        item.graphic === "wallpaper" ? (
          <WallpaperFeature item={item} key={item.title} />
        ) : (
          <PlaygroundCard item={item} key={item.title} />
        )
      )}
    </div>
  </div>
);
export const Route = createFileRoute("/playground")({
  component: PlaygroundPage,
  head: () => ({
    meta: [
      { title: "Playground — Gavin Kline" },
      {
        content:
          "WebGL shaders, a self-deploying homelab, faster type checking in ts-pattern, and an endless dungeon crawler.",
        name: "description",
      },
      { content: "Playground — Gavin Kline", property: "og:title" },
      {
        content:
          "WebGL shaders, a self-deploying homelab, faster type checking in ts-pattern, and an endless dungeon crawler.",
        property: "og:description",
      },
      { content: "website", property: "og:type" },
    ],
  }),
});
