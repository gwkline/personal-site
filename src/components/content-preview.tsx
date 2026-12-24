import { Link } from "@tanstack/react-router";

import type { Post } from "@/lib/posts";

export const PostRow = ({ post }: { post: Post }) => (
  <Link
    className="group/post block space-y-1 py-1"
    params={{ slug: post.slug }}
    to="/posts/$slug"
  >
    <span className="flex items-baseline justify-between gap-6">
      <span className="font-medium transition-colors group-hover/post:text-primary">
        {post.title}
      </span>
      <time
        className="shrink-0 text-muted-foreground text-sm"
        dateTime={post.rawDate}
      >
        {post.date}
      </time>
    </span>
    {post.description ? (
      <span className="block text-muted-foreground text-sm leading-relaxed">
        {post.description}
      </span>
    ) : null}
  </Link>
);
