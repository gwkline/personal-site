import { createMiddleware } from "@tanstack/react-start";
import { appendResponseHeader } from "@tanstack/react-start/server";

import { AGENT_MARKDOWN_COPY } from "@/content/copy";
import { getPostBySlug } from "@/lib/posts";

const STATIC_PAGE_MARKDOWN: Record<string, string> = AGENT_MARKDOWN_COPY;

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
