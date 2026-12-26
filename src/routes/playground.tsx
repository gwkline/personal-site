import { createFileRoute } from "@tanstack/react-router";

import { PLAYGROUND_EXPERIMENTS } from "@/components/home/experiments";
import { pageTitleVariants } from "@/components/page-header";
import { PlaygroundCard } from "@/components/playground-card";
import { Grid } from "@/components/ui/grid";
import { PLAYGROUND_COPY } from "@/content/copy";

const PlaygroundPage = () => (
  <div className="space-y-6 sm:space-y-9">
    <h1 className={pageTitleVariants()}>{PLAYGROUND_COPY.title}</h1>
    <Grid cols="3" gap="none" className="gap-x-6 gap-y-9">
      {PLAYGROUND_EXPERIMENTS.map((item) => (
        <PlaygroundCard
          className={item.graphic === "wallpaper" ? "md:col-span-3" : undefined}
          item={item}
          key={item.to ?? item.href}
        />
      ))}
    </Grid>
  </div>
);
export const Route = createFileRoute("/playground")({
  component: PlaygroundPage,
  head: () => ({
    meta: [
      { title: PLAYGROUND_COPY.meta.title },
      {
        content: PLAYGROUND_COPY.meta.description,
        name: "description",
      },
      { content: PLAYGROUND_COPY.meta.ogTitle, property: "og:title" },
      {
        content: PLAYGROUND_COPY.meta.ogDescription,
        property: "og:description",
      },
      { content: "website", property: "og:type" },
    ],
  }),
});
