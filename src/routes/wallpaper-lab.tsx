import { createFileRoute } from "@tanstack/react-router";
import { createStandardSchemaV1 } from "nuqs";
import { NuqsAdapter } from "nuqs/adapters/tanstack-router";

import { wallpaperSearchParams } from "@/components/wallpaper/wallpaper-query";
import { WallpaperStudio } from "@/components/wallpaper/wallpaper-studio";
import { ROUTE_META } from "@/content/copy";

const WallpaperLabPage = () => (
  <NuqsAdapter>
    <WallpaperStudio />
  </NuqsAdapter>
);

export const Route = createFileRoute("/wallpaper-lab")({
  component: WallpaperLabPage,
  head: () => ({
    meta: [
      { title: ROUTE_META.wallpaperLab.title },
      {
        content: ROUTE_META.wallpaperLab.description,
        name: "description",
      },
      { content: ROUTE_META.wallpaperLab.ogTitle, property: "og:title" },
      {
        content: ROUTE_META.wallpaperLab.ogDescription,
        property: "og:description",
      },
      { content: "website", property: "og:type" },
    ],
  }),
  validateSearch: createStandardSchemaV1(wallpaperSearchParams, {
    partialOutput: true,
  }),
});
