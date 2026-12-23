import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { useState } from "react";

import { getProjectTone } from "@/components/work/project-tones";
import { getOutcome, WorkLead, WorkStage } from "@/components/work/work-stage";
import { getProjectsInIndexOrder } from "@/lib/projects";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

const routeApi = getRouteApi("/work/");

const groups = [
  { label: "Professional", type: "work" },
  { label: "Personal", type: "personal" },
  { label: "Open Source", type: "oss" },
] as const satisfies readonly { label: string; type: Project["type"] }[];

const ProjectRow = ({
  isActive,
  onPreview,
  project,
}: {
  isActive: boolean;
  onPreview: (slug: string) => void;
  project: Project;
}) => (
  <Link
    className={cn(
      "group/row relative -mx-3 grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 rounded-lg px-3 py-4 transition-colors duration-base hover:bg-fill-1",
      isActive && "lg:bg-fill-1",
      getProjectTone(project.slug)
    )}
    onFocus={() => onPreview(project.slug)}
    onPointerEnter={(event) => {
      if (event.pointerType === "mouse") {
        onPreview(project.slug);
      }
    }}
    params={{ slug: project.slug }}
    to="/work/$slug"
  >
    <span
      aria-hidden="true"
      className={cn(
        "absolute inset-y-4 left-0 hidden w-0.5 rounded-full bg-(--tone) transition-transform duration-slow lg:block",
        isActive ? "scale-y-100" : "scale-y-0"
      )}
    />
    <h3
      className={cn(
        "font-medium text-base transition-colors duration-base",
        !isActive && "lg:text-muted-foreground"
      )}
    >
      {project.title}
    </h3>
    <p className="self-center text-muted-foreground text-sm">
      {project.period}
    </p>
    <p className="col-span-2 text-muted-foreground text-sm">
      {getOutcome(project)}
    </p>
  </Link>
);

const WorkPage = () => {
  const { projects } = routeApi.useLoaderData();
  const [activeSlug, setActiveSlug] = useState(projects[0]?.slug);
  const [lead] = projects;
  const active = projects.find(({ slug }) => slug === activeSlug) ?? lead;

  return (
    <div className="pb-8">
      <h1 className="font-heading font-semibold text-4xl sm:text-5xl">Work</h1>
      <div className="mt-8 grid gap-x-12 gap-y-10 sm:mt-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)] xl:gap-x-16">
        {lead ? (
          <div className="lg:hidden">
            <WorkLead project={lead} />
          </div>
        ) : null}
        <div className="space-y-10">
          {groups.map((group) => {
            const groupProjects = projects.filter(
              (project) => project.type === group.type
            );
            return groupProjects.length > 0 ? (
              <section aria-labelledby={`work-${group.type}`} key={group.type}>
                <h2
                  className="border-b pb-3 text-muted-foreground text-sm"
                  id={`work-${group.type}`}
                >
                  {group.label}
                </h2>
                <ul className="divide-y">
                  {groupProjects.map((project) => (
                    <li
                      className={cn(project === lead && "hidden lg:block")}
                      key={project.slug}
                    >
                      <ProjectRow
                        isActive={project === active}
                        onPreview={setActiveSlug}
                        project={project}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null;
          })}
        </div>
        {active ? (
          <div className="hidden lg:block">
            <div className="sticky top-24">
              <WorkStage active={active} projects={projects} />
            </div>
          </div>
        ) : null}
      </div>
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
  loader: () => ({ projects: getProjectsInIndexOrder() }),
});
