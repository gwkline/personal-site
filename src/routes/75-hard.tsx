import { createFileRoute } from "@tanstack/react-router";

import { LongRunPage } from "@/components/75-hard/long-run-page";

export const Route = createFileRoute("/75-hard")({
  component: LongRunPage,
  head: () => ({
    meta: [
      { title: "75 Hard — Gavin Kline" },
      {
        content:
          "75 days of daily discipline, marathon miles, and wedding prep—plotted along the NYC Marathon course.",
        name: "description",
      },
      {
        content: "75 Hard — Gavin Kline",
        property: "og:title",
      },
      {
        content:
          "75 days from July to September 2026: training for the NYC Marathon and getting ready for my wedding.",
        property: "og:description",
      },
      { content: "website", property: "og:type" },
      { content: "summary_large_image", name: "twitter:card" },
    ],
  }),
});
