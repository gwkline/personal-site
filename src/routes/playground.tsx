import { createFileRoute } from "@tanstack/react-router";

import { pageTitleVariants } from "@/components/page-header";
import { PlaygroundCard, WallpaperFeature } from "@/components/playground-card";
import { playgroundItems } from "@/lib/playground";

const PlaygroundPage = () => (
  <div>
    <h1 className={pageTitleVariants()}>Playground</h1>
    <div className="mt-6 sm:mt-9">
      {playgroundItems.map((item) =>
        item.graphic === "wallpaper" ? (
          <WallpaperFeature item={item} key={item.to} />
        ) : (
          <PlaygroundCard item={item} key={item.to} />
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
          "WebGL shaders, an endless dungeon crawler, a 75 Hard marathon log, and a live component lab.",
        name: "description",
      },
      { content: "Playground — Gavin Kline", property: "og:title" },
      {
        content:
          "WebGL shaders, an endless dungeon crawler, a 75 Hard marathon log, and a live component lab.",
        property: "og:description",
      },
      { content: "website", property: "og:type" },
    ],
  }),
});
