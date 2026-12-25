import { RegistryProvider } from "@effect/atom-react";
import { createFileRoute } from "@tanstack/react-router";

import { DepthsGame } from "@/components/depths/depths-game";
import { ROUTE_META } from "@/content/copy";

const DepthsPage = () => (
  <RegistryProvider>
    <DepthsGame />
  </RegistryProvider>
);

export const Route = createFileRoute("/depths")({
  component: DepthsPage,
  head: () => ({
    meta: [
      { title: ROUTE_META.depths.title },
      {
        content: ROUTE_META.depths.description,
        name: "description",
      },
      { content: ROUTE_META.depths.ogTitle, property: "og:title" },
      {
        content: ROUTE_META.depths.ogDescription,
        property: "og:description",
      },
      { content: "website", property: "og:type" },
    ],
  }),
});
