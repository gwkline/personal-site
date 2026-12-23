import { createMiddleware } from "@tanstack/react-start";
import { appendResponseHeader } from "@tanstack/react-start/server";

import { getPostBySlug } from "@/lib/posts";

const STATIC_PAGE_MARKDOWN: Record<string, string> = {
  "/": `# Gavin Kline

Head of Engineering at GovDash. Building AI agent systems, backend
infrastructure, and web software. This site hosts shipped case studies,
field notes, a 75 Hard marathon log, and interactive experiments.

## Where to go next

- /work: shipped systems and case studies
- /posts: field notes on engineering and AI systems, newest first
- /about: background, working style, and toolkit
- /playground: WebGL shaders, an endless roguelike, and interactive builds
- /llms.txt: machine-readable index of everything above
`,
  "/75-hard": `# 75 Hard

Seventy-five days of NYC Marathon training and wedding prep, plotted
along the five-borough course: two workouts, a diet, ten pages of
reading, a gallon of water, and a progress photo every day.
`,
  "/about": `# About Gavin Kline

Syracuse lacrosse and computer science to Head of Engineering at
GovDash. Background, how I work, and what I build with.

See /work for shipped projects and /posts for field notes.
`,
  "/playground": `# Playground

Interactive builds and experiments: a WebGL wallpaper studio, a 75 Hard
marathon log, an endless pixel-art roguelike, and a live component lab.
`,
  "/work": `# Work

Shipped systems, platforms, and open-source tools, newest first. Each
case study covers role, period, metrics, and architecture.

See /llms.txt for the full project index.
`,
};

const postToMarkdown = (
  post: NonNullable<ReturnType<typeof getPostBySlug>>
): string =>
  `# ${post.title}

${post.description ? `${post.description}\n` : ""}
- Published: ${post.date}
- Reading time: ${post.readingTime}
- URL: https://gavinkline.com/posts/${post.slug}

${post.content}
`;

const agentLinks = [
  '</llms.txt>; rel="service-doc"; type="text/plain"',
  '</rss.xml>; rel="alternate"; type="application/rss+xml"',
  '</sitemap.xml>; rel="describedby"; type="application/xml"',
  '/.well-known/api-catalog; rel="api-catalog"; type="application/linkset+json"',
].join(", ");

/** Agent discovery: RFC 8288 Link headers on every HTML response and
 * text/markdown negotiation for agents that prefer it. */
export const agentDiscovery = createMiddleware({ type: "request" }).server(
  async ({ request, next }) => {
    const url = new URL(request.url);
    const accept = request.headers.get("accept") ?? "";
    const wantsMarkdown = accept.includes("text/markdown");
    const postMatch = /^\/posts\/(?<slug>[\w-]+?)(?:\.md)?$/u.exec(
      url.pathname
    );
    // The .md suffix negotiates by itself; no Accept header required.
    const wantsMarkdownOrSuffix =
      wantsMarkdown || (postMatch?.[0].endsWith(".md") ?? false);

    if (wantsMarkdownOrSuffix && postMatch) {
      const post = getPostBySlug(postMatch.groups?.slug ?? "");
      if (post) {
        return new Response(postToMarkdown(post), {
          headers: {
            "Content-Type": "text/markdown; charset=utf-8",
            Link: agentLinks,
          },
        });
      }
    }

    if (wantsMarkdown && !postMatch && STATIC_PAGE_MARKDOWN[url.pathname]) {
      return new Response(STATIC_PAGE_MARKDOWN[url.pathname], {
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
          Link: agentLinks,
        },
      });
    }

    const result =
      // oxlint-disable-next-line node/callback-return
      await next();
    appendResponseHeader("Link", agentLinks);
    return result;
  }
);
