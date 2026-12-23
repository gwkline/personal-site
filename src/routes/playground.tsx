import { createFileRoute } from "@tanstack/react-router";

import { pageTitleVariants } from "@/components/page-header";
import { PlaygroundCard } from "@/components/playground-card";
import { Grid } from "@/components/ui/grid";
import { playgroundItems } from "@/lib/playground";

const PlaygroundPage = () => (
  <div className="space-y-6 sm:space-y-9">
    <h1 className={pageTitleVariants()}>Playground</h1>
    <Grid cols="3" gap="none" className="gap-x-6 gap-y-9">
      {playgroundItems.map((item) => (
        <PlaygroundCard
          className={item.graphic === "wallpaper" ? "md:col-span-3" : undefined}
          item={item}
          key={item.to}
        />
      ))}
    </Grid>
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
