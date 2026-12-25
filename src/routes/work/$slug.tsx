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
import {
  getSectionTopic,
  splitCaseSections,
} from "@/components/work/case-sections";
import type { CaseSection } from "@/components/work/case-sections";
import { caseStudies } from "@/components/work/case-studies";
import { getProjectTone } from "@/components/work/project-tones";
import { SITE_META, WORK_COPY } from "@/content/copy";
import { getProjectBySlug, getProjectsInIndexOrder } from "@/lib/projects";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

const routeApi = getRouteApi("/work/$slug");

const HEADLINE_METRICS = 3;

const getNextProject = (slug: string): Project | undefined => {
  const projects = getProjectsInIndexOrder();
  const position = projects.findIndex((project) => project.slug === slug);
  return projects[(position + 1) % projects.length];
};

const ProjectLinks = ({ links }: { links: Project["links"] }) =>
  links?.live || links?.github ? (
    <div className="mt-8 flex flex-wrap gap-3">
      {links.live ? (
        <Button
          nativeButton={false}
          render={
            <a
              aria-label={WORK_COPY.detail.liveAriaLabel}
              href={links.live}
              rel="noopener noreferrer"
              target="_blank"
            />
          }
          size="sm"
        >
          <ExternalLink className="size-4" />
          {WORK_COPY.detail.liveLabel}
        </Button>
      ) : null}
      {links.github ? (
        <Button
          nativeButton={false}
          render={
            <a
              aria-label={WORK_COPY.detail.sourceAriaLabel}
              href={links.github}
              rel="noopener noreferrer"
              target="_blank"
            />
          }
          size="sm"
          variant="outline"
        >
          <SiGithub className="size-4" />
          {WORK_COPY.detail.sourceLabel}
        </Button>
      ) : null}
    </div>
  ) : null;

const MetricRow = ({ metrics }: { metrics: Project["metrics"] }) => (
  <dl className="mt-10 grid divide-y border-y sm:mt-14 sm:auto-cols-fr sm:grid-flow-col sm:divide-x sm:divide-y-0">
    {metrics.map((metric) => (
      <div
        className="flex flex-col-reverse justify-end gap-1.5 py-4 sm:px-8 sm:py-7 sm:first:pl-0 sm:last:pr-0"
        key={metric.label}
      >
        <dt className="text-muted-foreground text-xs leading-snug sm:text-sm">
          {metric.label}
        </dt>
        <dd className="whitespace-nowrap font-heading font-medium text-2xl sm:text-4xl">
          {metric.value}
        </dd>
      </div>
    ))}
  </dl>
);

/** The topic sits in the margin; the point and the prose share a column. */
const SectionProse = ({ section }: { section: CaseSection }) => {
  const topic = getSectionTopic(section);
  const point = section.heading.slice(topic.length + 1).trim();
  return (
    <div className="grid gap-x-12 gap-y-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      {section.heading ? (
        <h2 className="text-balance font-medium text-2xl">
          {topic}
          {point ? (
            <span className="block text-muted-foreground first-letter:uppercase">
              {point}
            </span>
          ) : null}
        </h2>
      ) : null}
      <div className="prose [&>:first-child]:mt-0! [&>:last-child]:mb-0! lg:col-start-2">
        <Markdown>{section.body}</Markdown>
      </div>
    </div>
  );
};

const ProjectDetailPage = () => {
  const { slug } = routeApi.useParams();
  const project = getProjectBySlug(slug);
  if (!project) {
    return null;
  }
  const next = getNextProject(slug);
  const study = caseStudies[slug];
  const metrics = project.metrics.slice(0, HEADLINE_METRICS);
  const leadsWithEvidence = metrics.length > 0;
  const sections = splitCaseSections(project.description);

  return (
    <div className={cn("pb-8", getProjectTone(slug))}>
      <Link
        className="group/back inline-flex items-center gap-2 text-muted-foreground text-sm transition-colors duration-fast hover:text-foreground"
        to="/work"
      >
        <ArrowLeft className="size-3.5 transition-transform duration-fast group-hover/back:-translate-x-0.5" />
        {WORK_COPY.detail.backLabel}
      </Link>

      <header className={study?.Body ? "pt-6 sm:pt-8" : "pt-8 sm:pt-12"}>
        <p className="flex items-center gap-2.5 font-medium text-sm">
          <span aria-hidden="true" className="size-2 rounded-xs bg-(--tone)" />
          {project.title}
        </p>
        <h1 className="mt-3 max-w-4xl text-balance font-heading font-semibold text-4xl sm:text-5xl md:text-6xl">
          {study?.outcome ?? project.title}
        </h1>
        <p className="mt-5 max-w-2xl text-base text-muted-foreground leading-relaxed sm:text-lg">
          {project.summary}
        </p>
        <p className="mt-5 text-muted-foreground text-sm">
          <span className="text-foreground">{project.role}</span>
          <span className="block sm:ml-4 sm:inline">{project.period}</span>
        </p>
        <ProjectLinks links={project.links} />
      </header>

      {leadsWithEvidence ? <MetricRow metrics={metrics} /> : null}

      <div
        className={cn(
          "space-y-16 sm:space-y-24",
          leadsWithEvidence && "mt-10 sm:mt-14",
          !leadsWithEvidence &&
            (study?.Body
              ? "mt-8 border-t pt-8 sm:mt-10"
              : "mt-12 border-t pt-10 sm:mt-16 sm:pt-14")
        )}
      >
        {study?.Body ? (
          <study.Body sections={sections} />
        ) : (
          sections.map((section) => {
            const SectionScene = study?.scenes[getSectionTopic(section)];
            return (
              <section
                className={cn(
                  "flex gap-8 sm:gap-10",
                  leadsWithEvidence ? "flex-col" : "flex-col-reverse"
                )}
                key={section.heading}
              >
                {SectionScene ? <SectionScene /> : null}
                <SectionProse section={section} />
              </section>
            );
          })
        )}
        <section className="grid gap-x-12 gap-y-3 border-t pt-8 text-sm lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <h2 className="text-muted-foreground">
            {WORK_COPY.detail.builtWith}
          </h2>
          <p>{project.tech.join(", ")}</p>
        </section>
      </div>

      {next && next.slug !== project.slug ? (
        <Link
          className="group/next mt-16 flex items-end justify-between gap-6 border-t pt-8 pb-4 sm:mt-24"
          params={{ slug: next.slug }}
          to="/work/$slug"
        >
          <span>
            <span className="block text-muted-foreground text-sm">
              {WORK_COPY.detail.nextProject}
            </span>
            <span className="mt-2 block text-balance font-heading font-medium text-2xl sm:text-3xl">
              {next.title}
            </span>
          </span>
          <ArrowRight className="mb-1.5 size-5 shrink-0 text-muted-foreground transition-[color,transform] duration-base group-hover/next:translate-x-1 group-hover/next:text-foreground" />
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
            { title: `${project.title} — ${SITE_META.siteTitle}` },
            {
              content: project.summary,
              name: "description",
            },
          ]
        : [{ title: WORK_COPY.meta.title }],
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
