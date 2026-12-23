import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import type { Post } from "@/lib/posts";
import type { Project } from "@/lib/projects";

const PROJECT_SURFACE =
  "group/project block overflow-hidden rounded-2xl border bg-card transition-colors duration-base hover:border-foreground/25";

const Metric = ({ metric }: { metric: Project["metrics"][number] }) => (
  <div className="flex flex-col-reverse justify-end gap-1">
    <dt className="text-muted-foreground text-xs sm:text-sm">{metric.label}</dt>
    <dd className="font-heading font-semibold text-3xl sm:text-4xl">
      {metric.value}
    </dd>
  </div>
);

const ProjectByline = ({ project }: { project: Project }) => (
  <p className="flex items-center gap-3 text-sm">
    <span className="font-medium">{project.title}</span>
    <span className="text-muted-foreground">{project.period}</span>
    <ArrowRight className="ml-auto size-4 text-muted-foreground transition-[color,translate] duration-base group-hover/project:translate-x-0.5 group-hover/project:text-foreground" />
  </p>
);

interface ProjectPreviewProps {
  outcome: string;
  project: Project;
  /** The drawing that proves the outcome. */
  scene: React.ReactNode;
}

/** The full-width chapter: claim and numbers above, the system below. */
export const FeaturedProject = ({
  outcome,
  project,
  scene,
}: ProjectPreviewProps) => (
  <Link
    className={PROJECT_SURFACE}
    params={{ slug: project.slug }}
    to="/work/$slug"
  >
    <div className="grid gap-5 p-5 sm:p-8 lg:gap-9 lg:px-7 lg:py-8">
      <ProjectByline project={project} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end lg:gap-16">
        <h3 className="max-w-2xl font-heading font-semibold text-2xl text-balance sm:text-4xl lg:text-5xl">
          {outcome}
        </h3>
        <dl className="grid grid-cols-2 gap-6">
          {project.metrics.slice(0, 2).map((metric) => (
            <Metric key={metric.label} metric={metric} />
          ))}
        </dl>
      </div>
    </div>
    {scene}
  </Link>
);

/** Half-width sibling of `FeaturedProject`; its scene carries the numbers. */
export const ProjectCard = ({
  outcome,
  project,
  scene,
}: ProjectPreviewProps) => (
  <Link
    className={PROJECT_SURFACE}
    params={{ slug: project.slug }}
    to="/work/$slug"
  >
    {scene}
    <div className="grid gap-3 border-t p-5 lg:p-7">
      <ProjectByline project={project} />
      <h3 className="font-heading font-semibold text-xl text-balance lg:text-2xl">
        {outcome}
      </h3>
    </div>
  </Link>
);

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
