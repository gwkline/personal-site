import { createFileRoute } from "@tanstack/react-router";

import { pageTitleVariants } from "@/components/page-header";
import { PlaygroundCard } from "@/components/playground-card";
import { Grid } from "@/components/ui/grid";
import { playgroundItems } from "@/lib/playground";

const PlaygroundPage = () => (
  <div className="space-y-6 sm:space-y-9">
    <h1 className={pageTitleVariants()}>Playground</h1>
    <Grid cols="3" gap="none" className="gap-x-8 md:gap-y-9">
      {playgroundItems.map((item) => (
        <PlaygroundCard
          className={
            item.graphic === "wallpaper"
              ? "mb-6 md:col-span-3 md:mb-0"
              : undefined
          }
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
          "Interactive experiments, living data, and ongoing builds by Gavin Kline.",
        name: "description",
      },
      { content: "Playground — Gavin Kline", property: "og:title" },
      {
        content:
          "Interactive experiments, living data, and ongoing builds by Gavin Kline.",
        property: "og:description",
      },
      { content: "website", property: "og:type" },
    ],
  }),
});
