import { Link } from "@tanstack/react-router";

import type { Post } from "@/lib/posts";

/** One line per post: its title, then when it was written. */
export const PostRow = ({ post }: { post: Post }) => (
  <Link
    className="group/post flex items-baseline gap-3"
    params={{ slug: post.slug }}
    to="/posts/$slug"
  >
    <span className="font-medium underline decoration-2 decoration-fill-4 underline-offset-4 transition-colors duration-fast group-hover/post:decoration-primary">
      {post.title}
    </span>
    <time
      className="shrink-0 font-mono text-micro text-muted-foreground uppercase"
      dateTime={post.rawDate}
    >
      {post.date}
    </time>
  </Link>
);
