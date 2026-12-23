import SiGithub from "@icons-pack/react-simple-icons/icons/SiGithub.mjs";
import {
  createFileRoute,
  getRouteApi,
  Link,
  notFound,
} from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import Markdown from "react-markdown";

import { Button } from "@/components/ui/button";
import { Dither } from "@/components/ui/dither";
import { MonoLabel } from "@/components/ui/mono-label";
import { ProjectGraphic } from "@/components/work/project-graphics";
import { getProjectBySlug, getProjectsInIndexOrder } from "@/lib/projects";
import type { Project } from "@/lib/projects";

const routeApi = getRouteApi("/work/$slug");
const getProjectTypeLabel = (type: Project["type"]): string => {
  switch (type) {
    case "work": {
      return "Professional";
    }
    case "personal": {
      return "Personal";
    }
    case "oss": {
      return "Open source";
    }
    default: {
      const exhaustiveType: never = type;
      return exhaustiveType;
    }
  }
};

const getNextProject = (slug: string): Project | undefined => {
  const projects = getProjectsInIndexOrder();
  const position = projects.findIndex((project) => project.slug === slug);
  return projects[(position + 1) % projects.length];
};

const Fact = ({
  children,
  label,
}: {
  children: React.ReactNode;
  label: string;
}) => (
  <div className="space-y-1.5 border-t py-4">
    <MonoLabel render={<dt />} tracking="label">
      {label}
    </MonoLabel>
    <dd className="text-sm leading-relaxed">{children}</dd>
  </div>
);

/** The numbers first, then the plain facts of the engagement. */
const CaseRail = ({ project }: { project: Project }) => (
  <aside
    aria-label="Project facts"
    className="lg:sticky lg:top-24 lg:self-start"
  >
    {project.metrics.length > 0 ? (
      <dl className="grid grid-cols-2 gap-x-6 lg:grid-cols-1">
        {project.metrics.map((metric) => (
          <div
            className="flex flex-col-reverse gap-1 border-t py-4"
            key={metric.label}
          >
            <MonoLabel render={<dt />} tracking="label">
              {metric.label}
            </MonoLabel>
            <dd className="font-heading font-semibold text-4xl text-primary tabular-nums">
              {metric.value}
            </dd>
          </div>
        ))}
      </dl>
    ) : null}
    <dl>
      <Fact label="Role">{project.role}</Fact>
      <Fact label="Period">{project.period}</Fact>
      <Fact label="Built with">
        <ul className="font-mono text-muted-foreground text-xs leading-relaxed">
          {project.tech.map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </ul>
      </Fact>
    </dl>
    {project.links?.live || project.links?.github ? (
      <div className="flex flex-wrap gap-3 border-t pt-5">
        {project.links.live ? (
          <Button
            nativeButton={false}
            render={
              <a
                aria-label="View live project"
                href={project.links.live}
                rel="noopener noreferrer"
                target="_blank"
              />
            }
            size="sm"
          >
            <ExternalLink className="size-4" />
            View live
          </Button>
        ) : null}
        {project.links.github ? (
          <Button
            nativeButton={false}
            render={
              <a
                aria-label="View source on GitHub"
                href={project.links.github}
                rel="noopener noreferrer"
                target="_blank"
              />
            }
            size="sm"
            variant="outline"
          >
            <SiGithub className="size-4" />
            Source
          </Button>
        ) : null}
      </div>
    ) : null}
  </aside>
);

const ProjectDetailPage = () => {
  const { slug } = routeApi.useParams();
  const project = getProjectBySlug(slug);
  if (!project) {
    return null;
  }
  const next = getNextProject(slug);

  return (
    <div className="pb-8">
      <Link
        className="group/back inline-flex items-center gap-2 font-mono text-micro text-muted-foreground uppercase tracking-label transition-colors duration-fast hover:text-foreground"
        to="/work"
      >
        <ArrowLeft className="size-3.5 transition-transform duration-fast group-hover/back:-translate-x-0.5" />
        Work index
      </Link>

      <header className="relative isolate pt-10 pb-10 sm:pt-14 sm:pb-12">
        <Dither
          block={4}
          density={0.6}
          from="100% 0%"
          reach={0.32}
          strength="default"
        />
        <MonoLabel tone="primary" tracking="eyebrow">
          Case study · {getProjectTypeLabel(project.type)}
        </MonoLabel>
        <h1 className="mt-4 max-w-4xl font-heading font-semibold text-5xl text-balance sm:text-6xl md:text-7xl">
          {project.title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted-foreground leading-relaxed sm:text-xl">
          {project.summary}
        </p>
      </header>

      <ProjectGraphic className="aspect-[10/3] h-auto" project={project} />

      <div className="grid gap-12 pt-12 sm:pt-16 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-16">
        <CaseRail project={project} />
        {project.description ? (
          <article className="prose max-w-article [&>p:first-child]:mt-0 [&>p:first-child]:text-xl [&>p:first-child]:leading-relaxed">
            <Markdown>{project.description}</Markdown>
          </article>
        ) : null}
      </div>

      {next && next.slug !== project.slug ? (
        <Link
          className="group/next relative isolate mt-16 block border-t pt-8 pb-4 [--dither-gain:0] hover:[--dither-gain:1] focus-visible:[--dither-gain:1] sm:mt-24"
          params={{ slug: next.slug }}
          to="/work/$slug"
        >
          <Dither
            density={0.42}
            from="270deg"
            reach={0.5}
            shape="linear"
            strength="soft"
          />
          <MonoLabel tracking="eyebrow">Next project</MonoLabel>
          <span className="mt-3 flex items-end justify-between gap-6">
            <span className="font-heading font-semibold text-4xl text-balance transition-colors duration-base group-hover/next:text-primary sm:text-5xl md:text-6xl">
              {next.title}
            </span>
            <ArrowRight className="mb-2 size-7 shrink-0 text-muted-foreground transition-[color,transform] duration-base group-hover/next:translate-x-1 group-hover/next:text-primary" />
          </span>
        </Link>
      ) : null}
    </div>
  );
};
export const Route = createFileRoute("/work/$slug")({
  component: ProjectDetailPage,
  head: ({ params }) => {
    const project = getProjectBySlug(params.slug);
    return {
      meta: project
        ? [
            { title: `${project.title} — Gavin Kline` },
            {
              content: project.summary,
              name: "description",
            },
          ]
        : [{ title: "Work — Gavin Kline" }],
    };
  },
  loader: ({ params }) => {
    const project = getProjectBySlug(params.slug);
    if (!project) {
      throw notFound();
    }
    return { project };
  },
});
