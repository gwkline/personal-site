import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { Rss } from "lucide-react";

import { PostIndex } from "@/components/post-index";
import { Dither } from "@/components/ui/dither";
import { MonoLabel } from "@/components/ui/mono-label";
import { WRITING_COPY } from "@/content/copy";
import { getPosts } from "@/lib/posts";

const routeApi = getRouteApi("/posts/");

const YEAR_LENGTH = 4;

const WritingPage = () => {
  const { posts } = routeApi.useLoaderData();
  const firstYear = posts.at(-1)?.rawDate.slice(0, YEAR_LENGTH);
  return (
    <div className="pb-8">
      <header className="relative isolate space-y-6 pb-12 sm:pb-16">
        <Dither
          block={4}
          density={0.6}
          from="100% 0%"
          reach={0.32}
          strength="default"
          tone="info"
        />
        <div>
          <MonoLabel tone="primary" tracking="eyebrow">
            {WRITING_COPY.eyebrow}
          </MonoLabel>
          <h1 className="mt-4 font-heading font-semibold text-6xl sm:text-7xl">
            {WRITING_COPY.title}
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted-foreground leading-relaxed sm:text-xl">
            {WRITING_COPY.description}
          </p>
        </div>
        <MonoLabel
          className="flex flex-wrap items-center gap-x-5 gap-y-2"
          render={<div />}
          tracking="label"
        >
          <span>
            {posts.length} {posts.length === 1 ? "note" : "notes"}
            {firstYear ? ` · since ${firstYear}` : null}
          </span>
          <a
            className="inline-flex items-center gap-1.5 text-foreground transition-colors duration-fast hover:text-primary"
            href="/rss.xml"
          >
            <Rss className="size-3.5" />
            {WRITING_COPY.rssLabel}
          </a>
        </MonoLabel>
      </header>

      <PostIndex posts={posts} />
    </div>
  );
};
export const Route = createFileRoute("/posts/")({
  component: WritingPage,
  head: () => ({
    meta: [
      { title: WRITING_COPY.meta.title },
      {
        content: WRITING_COPY.meta.description,
        name: "description",
      },
      { content: WRITING_COPY.meta.ogTitle, property: "og:title" },
      {
        content: WRITING_COPY.meta.ogDescription,
        property: "og:description",
      },
      { content: "website", property: "og:type" },
    ],
  }),
  loader: () => ({ posts: getPosts() }),
});
