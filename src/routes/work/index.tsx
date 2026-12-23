import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { caseStudies } from "@/components/work/case-studies";
import { getProjectsInIndexOrder } from "@/lib/projects";
import type { Project } from "@/lib/projects";

const routeApi = getRouteApi("/work/");

const groups = [
  { label: "Professional", type: "work" },
  { label: "Personal", type: "personal" },
  { label: "Open source", type: "oss" },
] as const satisfies readonly { label: string; type: Project["type"] }[];

/** The first metric when there is one, otherwise the outcome in words. */
const ProjectResult = ({ project }: { project: Project }) => {
  const [metric] = project.metrics;
  return metric ? (
    <>
      <span className="font-medium text-foreground">{metric.value}</span>{" "}
      {metric.label}
    </>
  ) : (
    (caseStudies[project.slug]?.outcome ?? project.summary)
  );
};

const ProjectRow = ({ project }: { project: Project }) => (
  <Link
    className="group/row -mx-3 grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 rounded-lg px-3 py-4 transition-colors duration-fast hover:bg-fill-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)_9rem_1rem] md:items-center md:py-5"
    params={{ slug: project.slug }}
    to="/work/$slug"
  >
    <h3 className="font-medium text-base">{project.title}</h3>
    <p className="self-center text-muted-foreground text-sm md:col-start-3 md:row-span-2 md:row-start-1 md:text-right">
      {project.period}
    </p>
    <p className="col-span-2 text-muted-foreground text-sm md:col-span-1 md:col-start-1 md:row-start-2">
      {project.role}
    </p>
    <p className="col-span-2 mt-1 text-muted-foreground text-sm md:col-span-1 md:col-start-2 md:row-span-2 md:row-start-1 md:mt-0">
      <ProjectResult project={project} />
    </p>
    <ArrowRight
      aria-hidden="true"
      className="hidden size-4 text-muted-foreground transition-[color,transform] duration-fast group-hover/row:translate-x-0.5 group-hover/row:text-foreground md:col-start-4 md:row-span-2 md:row-start-1 md:block"
    />
  </Link>
);

const WorkPage = () => {
  const { projects } = routeApi.useLoaderData();

  return (
    <div className="pb-8">
      <h1 className="font-heading font-semibold text-4xl sm:text-5xl">Work</h1>
      <div className="mt-8 space-y-10 sm:mt-12 sm:space-y-14">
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
                  <li key={project.slug}>
                    <ProjectRow project={project} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null;
        })}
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
