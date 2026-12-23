import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import type { Post } from "@/lib/posts";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

const PROJECT_SURFACE =
  "group/project rounded-2xl border bg-card transition-colors duration-base hover:border-foreground/25";

const Metric = ({
  className,
  metric,
}: {
  className?: string;
  metric: Project["metrics"][number];
}) => (
  <div className={cn("flex flex-col-reverse justify-end gap-1", className)}>
    <dt className="text-muted-foreground text-sm">{metric.label}</dt>
    <dd className="font-heading font-semibold text-3xl tabular-nums">
      {metric.value}
    </dd>
  </div>
);

const ProjectByline = ({ project }: { project: Project }) => (
  <p className="flex items-center justify-between gap-4 text-sm">
    <span className="font-medium">{project.title}</span>
    <span className="shrink-0 text-muted-foreground">{project.period}</span>
  </p>
);

const ReadMore = () => (
  <span className="inline-flex items-center gap-1.5 text-muted-foreground text-sm transition-colors group-hover/project:text-foreground">
    Read more
    <ArrowRight className="size-3.5 transition-transform duration-base group-hover/project:translate-x-0.5" />
  </span>
);

/** The full-width row: the outcome on one side, its evidence on the other. */
export const FeaturedProject = ({
  outcome,
  project,
}: {
  outcome: string;
  project: Project;
}) => (
  <Link
    className={cn(
      PROJECT_SURFACE,
      "grid md:grid-cols-[minmax(0,1fr)_18rem] lg:grid-cols-[minmax(0,1fr)_22rem]"
    )}
    params={{ slug: project.slug }}
    to="/work/$slug"
  >
    <div className="flex flex-col gap-6 p-6 sm:p-8 lg:p-10">
      <ProjectByline project={project} />
      <h3 className="max-w-lg font-heading font-semibold text-2xl text-balance sm:text-3xl lg:text-4xl">
        {outcome}
      </h3>
      <p className="max-w-lg text-muted-foreground leading-relaxed">
        {project.summary}
      </p>
      <div className="mt-auto pt-2">
        <ReadMore />
      </div>
    </div>
    <dl className="grid divide-y border-t md:border-t-0 md:border-l">
      {project.metrics.slice(0, 3).map((metric) => (
        <Metric
          className="px-6 py-5 sm:px-8 md:justify-center md:py-7"
          key={metric.label}
          metric={metric}
        />
      ))}
    </dl>
  </Link>
);

/** Half-width sibling of `FeaturedProject`. */
export const ProjectCard = ({
  outcome,
  project,
}: {
  outcome: string;
  project: Project;
}) => (
  <Link
    className={cn(PROJECT_SURFACE, "flex flex-col gap-6 p-6 sm:p-8")}
    params={{ slug: project.slug }}
    to="/work/$slug"
  >
    <ProjectByline project={project} />
    <h3 className="font-heading font-semibold text-xl text-balance sm:text-2xl">
      {outcome}
    </h3>
    <dl className="mt-auto grid grid-cols-2 gap-6 border-t pt-6">
      {project.metrics.slice(0, 2).map((metric) => (
        <Metric key={metric.label} metric={metric} />
      ))}
    </dl>
    <ReadMore />
  </Link>
);

export const PostRow = ({ post }: { post: Post }) => (
  <Link
    className="group/post block space-y-1 py-5"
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
