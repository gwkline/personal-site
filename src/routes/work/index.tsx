import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

import { Dither } from "@/components/ui/dither";
import { MonoLabel, monoLabelVariants } from "@/components/ui/mono-label";
import { ProjectGraphic } from "@/components/work/project-graphics";
import { getProjects } from "@/lib/projects";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

const routeApi = getRouteApi("/work/");

const INDEX_DIGITS = 2;

const groups = [
  { label: "Professional", type: "work" },
  { label: "Personal", type: "personal" },
  { label: "Open source", type: "oss" },
] as const satisfies readonly { label: string; type: Project["type"] }[];

const formatIndex = (position: number): string =>
  String(position).padStart(INDEX_DIGITS, "0");

const rowLink =
  "group/row relative isolate block outline-none [--dither-gain:0] hover:[--dither-gain:1] focus-visible:[--dither-gain:1]";

const rowTitle =
  "font-heading font-semibold text-balance transition-colors duration-base group-hover/row:text-primary group-focus-visible/row:text-primary";

const RowMeta = ({ index, project }: { index: number; project: Project }) => (
  <MonoLabel
    className="flex items-baseline gap-3"
    render={<div />}
    tracking="label"
  >
    <span className="text-primary">{formatIndex(index)}</span>
    <span>{project.period}</span>
  </MonoLabel>
);

/** The first project opens the index at full width, graphic first. */
const LeadProject = ({ project }: { project: Project }) => (
  <Link
    className={cn(rowLink, "space-y-6 pb-12 sm:pb-16")}
    params={{ slug: project.slug }}
    to="/work/$slug"
  >
    <div className="relative isolate">
      <ProjectGraphic
        className="aspect-[10/3] h-auto transition-colors duration-base group-hover/row:border-foreground/30"
        project={project}
      />
    </div>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-end lg:gap-12">
      <div className="space-y-3">
        <RowMeta index={1} project={project} />
        <h3 className={cn(rowTitle, "text-5xl sm:text-6xl md:text-7xl")}>
          {project.title}
        </h3>
      </div>
      <div className="space-y-3">
        <p className="font-heading font-medium text-foreground">
          {project.role}
        </p>
        <p className="text-muted-foreground leading-relaxed">
          {project.summary}
        </p>
      </div>
    </div>
  </Link>
);

const ProjectRow = ({
  index,
  project,
}: {
  index: number;
  project: Project;
}) => (
  <Link
    className={cn(
      rowLink,
      "grid gap-5 border-t py-8 sm:py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] md:items-center md:gap-10"
    )}
    params={{ slug: project.slug }}
    to="/work/$slug"
  >
    <Dither
      density={0.42}
      from="90deg"
      reach={0.5}
      shape="linear"
      strength="soft"
    />
    <div className="space-y-3">
      <RowMeta index={index} project={project} />
      <h3 className={cn(rowTitle, "text-3xl sm:text-4xl lg:text-5xl")}>
        {project.title}
      </h3>
      <p className="max-w-md text-muted-foreground text-sm leading-relaxed">
        <span className="text-foreground">{project.role}.</span>{" "}
        {project.summary}
      </p>
    </div>
    <div className="relative">
      <ProjectGraphic
        className="aspect-[10/3] h-auto transition-colors duration-base group-hover/row:border-foreground/30"
        project={project}
      />
      <ArrowUpRight className="absolute top-3 right-3 size-4 text-muted-foreground opacity-0 transition-[opacity,transform] duration-base group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5 group-hover/row:text-primary group-hover/row:opacity-100" />
    </div>
  </Link>
);

const WorkPage = () => {
  const { projects } = routeApi.useLoaderData();
  const [lead, ...rest] = projects;
  const grouped = groups.map((group) => ({
    ...group,
    projects: rest.filter((project) => project.type === group.type),
  }));
  // Numbered in the order the page reads, not the order the files load.
  const positions = new Map(
    [lead, ...grouped.flatMap((group) => group.projects)].map(
      (project, position) => [project?.slug, position + 1]
    )
  );

  return (
    <div className="pb-8">
      <header className="relative isolate pb-12 sm:pb-16">
        <Dither
          block={4}
          density={0.6}
          from="100% 0%"
          reach={0.32}
          strength="default"
        />
        <MonoLabel tone="primary" tracking="eyebrow">
          Index · {formatIndex(projects.length)} projects
        </MonoLabel>
        <h1 className="mt-4 font-heading font-semibold text-6xl sm:text-7xl">
          Work
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground leading-relaxed sm:text-xl">
          Selected products, platforms, and open-source projects I&apos;ve
          built, led, and shipped.
        </p>
      </header>

      {lead ? <LeadProject project={lead} /> : null}

      {grouped.map((group) => {
        const groupProjects = group.projects;
        if (groupProjects.length === 0) {
          return null;
        }
        return (
          <section
            aria-label={group.label}
            className="lg:grid lg:grid-cols-[8rem_minmax(0,1fr)] lg:gap-8"
            key={group.type}
          >
            <div className="border-t py-4 lg:py-10">
              <h2
                className={cn(
                  monoLabelVariants({ tracking: "eyebrow" }),
                  "lg:sticky lg:top-24"
                )}
              >
                {group.label}
              </h2>
            </div>
            <div>
              {groupProjects.map((project) => (
                <ProjectRow
                  index={positions.get(project.slug) ?? 0}
                  key={project.slug}
                  project={project}
                />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
};
export const Route = createFileRoute("/work/")({
  component: WorkPage,
  head: () => ({
    meta: [
      { title: "Work — Gavin Kline" },
      {
        content:
          "Selected products, platforms, and open-source projects built and led by Gavin Kline.",
        name: "description",
      },
    ],
  }),
  loader: () => ({ projects: getProjects() }),
});
