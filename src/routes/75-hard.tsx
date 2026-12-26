import { createFileRoute } from "@tanstack/react-router";

import { LongRunPage } from "@/components/75-hard/long-run-page";
import { ROUTE_META } from "@/content/copy";

export const Route = createFileRoute("/75-hard")({
  component: LongRunPage,
  head: () => ({
    meta: [
      { title: ROUTE_META.hard75.title },
      {
        content: ROUTE_META.hard75.description,
        name: "description",
      },
      {
        content: ROUTE_META.hard75.ogTitle,
        property: "og:title",
      },
      {
        content: ROUTE_META.hard75.ogDescription,
        property: "og:description",
      },
      { content: "website", property: "og:type" },
      { content: "summary_large_image", name: "twitter:card" },
    ],
  }),
});
