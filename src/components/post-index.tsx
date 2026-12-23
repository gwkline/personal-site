import { Link } from "@tanstack/react-router";
import { useQuery } from "convex/react";
import { ArrowRight, MessageCircle } from "lucide-react";

import { Dither } from "@/components/ui/dither";
import { MonoLabel } from "@/components/ui/mono-label";
import type { Post } from "@/lib/posts";

import { api } from "../../convex/_generated/api";

/** Below this many published posts, writing lives on Home instead of the nav. */
export const POSTS_NAV_THRESHOLD = 3;

const INDEX_DIGITS = 2;

const PostEntry = ({
  commentCount,
  number,
  post,
}: {
  commentCount: number;
  number: number;
  post: Post;
}) => (
  <li>
    <Link
      className="group/post relative isolate grid gap-4 border-t py-8 [--dither-gain:0] hover:[--dither-gain:1] focus-visible:[--dither-gain:1] sm:py-10 md:grid-cols-[10rem_minmax(0,1fr)_auto] md:gap-10"
      params={{ slug: post.slug }}
      to="/posts/$slug"
    >
      <Dither
        density={0.42}
        from="90deg"
        reach={0.5}
        shape="linear"
        strength="soft"
      />
      <MonoLabel
        className="flex gap-3 md:flex-col md:gap-1.5 md:pt-2"
        render={<div />}
        tracking="label"
      >
        <span className="text-primary">
          No. {String(number).padStart(INDEX_DIGITS, "0")}
        </span>
        <time dateTime={post.rawDate}>{post.date}</time>
      </MonoLabel>
      <div className="space-y-3">
        <h2 className="font-heading font-semibold text-4xl text-balance transition-colors duration-base group-hover/post:text-primary sm:text-5xl">
          {post.title}
        </h2>
        {post.description ? (
          <p className="max-w-xl text-lg text-muted-foreground leading-relaxed">
            {post.description}
          </p>
        ) : null}
        <MonoLabel
          className="flex flex-wrap items-center gap-x-4 gap-y-1"
          render={<div />}
          tracking="label"
        >
          <span>{post.readingTime}</span>
          {post.tags?.map((tag) => (
            <span key={tag}>#{tag}</span>
          ))}
          {commentCount > 0 ? (
            <span
              className="flex items-center gap-1"
              data-testid="post-comment-count"
            >
              <MessageCircle className="size-3.5" />
              {commentCount}
            </span>
          ) : null}
        </MonoLabel>
      </div>
      <ArrowRight className="hidden size-6 self-center text-muted-foreground transition-[color,transform] duration-base group-hover/post:translate-x-1 group-hover/post:text-primary md:block" />
    </Link>
  </li>
);

/** Numbered entries, newest first. */
export const PostIndex = ({ posts }: { posts: Post[] }) => {
  const postSlugs = posts.map((post) => post.slug);
  const commentCounts = useQuery(api.comments.countByPosts, { postSlugs });
  return (
    <ol className="border-b">
      {posts.map((post, position) => (
        <PostEntry
          commentCount={commentCounts?.[post.slug] ?? 0}
          key={post.slug}
          number={posts.length - position}
          post={post}
        />
      ))}
    </ol>
  );
};
