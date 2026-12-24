import { createFileRoute, getRouteApi, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import type { CSSProperties } from "react";

import { BandDrawing } from "@/components/work/band-drawing";
import {
  getSectionTopic,
  splitCaseSections,
} from "@/components/work/case-sections";
import { caseStudies } from "@/components/work/case-studies";
import { getProjectTone } from "@/components/work/project-tones";
import { getWorkBand } from "@/components/work/work-bands";
import type { BandTier, Today, WorkBand } from "@/components/work/work-bands";
import { getProjectsInIndexOrder } from "@/lib/projects";
import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

const routeApi = getRouteApi("/work/");

const groups = [
  { label: "Professional", type: "work" },
  { label: "Personal", type: "personal" },
  { label: "Open source", type: "oss" },
] as const satisfies readonly { label: string; type: Project["type"] }[];

const HEADLINE_METRICS = 3;
const HEADLINE_TOPICS = 5;

const TITLE: Record<BandTier, string> = {
  compact: "text-2xl sm:text-3xl",
  lead: "text-4xl sm:text-6xl lg:text-7xl",
  major: "text-4xl sm:text-5xl lg:text-6xl",
  standard: "text-3xl sm:text-4xl lg:text-5xl",
};

/** What a band carries under its title: measured numbers when the project
 * has them, otherwise the topics its case study covers. */
const getFacts = (project: Project): { label?: string; value: string }[] =>
  project.metrics.length > 0
    ? project.metrics.slice(0, HEADLINE_METRICS)
    : splitCaseSections(project.description)
        .slice(0, HEADLINE_TOPICS)
        .map((section) => ({ value: getSectionTopic(section) }));

/** The years a band covers, spread down its height like a ruler. */
const YearRuler = ({ years }: { years: string[] }) => (
  <ol
    aria-hidden="true"
    className="hidden flex-col justify-between gap-3 py-8 font-mono text-muted-foreground text-xs transition-colors duration-base group-hover/band:text-(--tone-ink) group-focus-visible/band:text-(--tone-ink) group-data-active/band:text-(--tone-ink) sm:flex"
  >
    {years.map((year) => (
      <li className="flex items-center gap-3" key={year}>
        <span className="h-px w-3 bg-current" />
        {year}
      </li>
    ))}
  </ol>
);

const Band = ({
  band,
  isActive,
  onActivate,
  project,
}: {
  band: WorkBand;
  isActive: boolean;
  onActivate: (slug: string) => void;
  project: Project;
}) => {
  const isCompact = band.tier === "compact";
  const outcome = caseStudies[project.slug]?.outcome ?? project.summary;
  return (
    <Link
      className={cn(
        "group/band relative isolate grid border-t outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[6.5rem_minmax(0,1fr)] sm:gap-x-6 sm:min-h-[calc(var(--span)*1rem)]",
        getProjectTone(project.slug)
      )}
      data-active={isActive ? "" : undefined}
      onFocus={() => onActivate(project.slug)}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") {
          onActivate(project.slug);
        }
      }}
      params={{ slug: project.slug }}
      style={{ "--span": band.span } as CSSProperties}
      to="/work/$slug"
    >
      <span
        aria-hidden="true"
        className="absolute top-0 left-0 h-px w-full origin-left scale-x-0 bg-(--tone) transition-transform duration-slow ease-out group-hover/band:scale-x-100 group-focus-visible/band:scale-x-100 group-data-active/band:scale-x-100"
      />
      <YearRuler years={band.years} />
      <div className="flex min-w-0 flex-col py-7 sm:py-8">
        <p className="font-mono text-muted-foreground text-xs sm:sr-only">
          {project.period.replace("Present", "Now")}
        </p>
        <h3
          className={cn(
            "mt-2 text-balance font-heading font-semibold sm:mt-0",
            TITLE[band.tier]
          )}
        >
          {project.title}
        </h3>
        <p
          className={cn(
            "max-w-xl text-balance text-muted-foreground",
            isCompact
              ? "mt-1.5 text-sm sm:text-base"
              : "mt-3 text-lg sm:text-xl"
          )}
        >
          {outcome}
        </p>
        {isCompact ? null : (
          <>
            <p className="mt-3 text-sm">{project.role}</p>
            <ul className="mt-auto flex flex-wrap gap-x-8 gap-y-3 pt-8 font-mono text-sm">
              {getFacts(project).map((fact) => (
                <li className="max-w-44" key={fact.value}>
                  <span
                    className={cn(
                      fact.label
                        ? "block font-semibold text-(--tone-ink) text-2xl"
                        : "text-muted-foreground"
                    )}
                  >
                    {fact.value}
                  </span>
                  {fact.label ? (
                    <span className="mt-1 block font-sans text-muted-foreground text-xs leading-snug">
                      {fact.label}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </>
        )}
        <BandDrawing
          className={cn(
            "-z-10 mt-6 h-[calc(var(--span)*0.3rem)] w-full sm:absolute sm:inset-y-px sm:right-0 sm:mt-0 sm:h-auto sm:w-2/5",
            isCompact ? "hidden sm:block" : "block"
          )}
          isActive={isActive}
          showsAtRest={!isCompact}
          slug={project.slug}
        />
      </div>
      <ArrowRight
        aria-hidden="true"
        className="absolute top-8 right-0 hidden size-5 -translate-x-1 text-(--tone-ink) opacity-0 transition-[opacity,transform] duration-base group-hover/band:translate-x-0 group-hover/band:opacity-100 group-focus-visible/band:translate-x-0 group-focus-visible/band:opacity-100 sm:block"
      />
    </Link>
  );
};

const WorkPage = () => {
  const { projects, today } = routeApi.useLoaderData();
  const [activeSlug, setActiveSlug] = useState(projects[0]?.slug);

  return (
    <div className="pb-8">
      <h1 className="font-heading font-semibold text-4xl sm:text-5xl">Work</h1>
      <div className="mt-8 sm:mt-12">
        {groups.map((group) => {
          const groupProjects = projects.filter(
            (project) => project.type === group.type
          );
          return groupProjects.length > 0 ? (
            <section
              aria-labelledby={`work-${group.type}`}
              className="mt-12 first:mt-0"
              key={group.type}
            >
              <h2
                className="pb-3 font-mono text-muted-foreground text-xs"
                id={`work-${group.type}`}
              >
                {group.label}
              </h2>
              <ul>
                {groupProjects.map((project) => (
                  <li key={project.slug}>
                    <Band
                      band={getWorkBand(project, today)}
                      isActive={project.slug === activeSlug}
                      onActivate={setActiveSlug}
                      project={project}
                    />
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
          "Shipped systems, platforms, and open-source tools built and led by Gavin Kline.",
        name: "description",
      },
    ],
  }),
  loader: (): { projects: Project[]; today: Today } => {
    const now = new Date();
    return {
      projects: getProjectsInIndexOrder(),
      today: { month: now.getMonth() + 1, year: now.getFullYear() },
    };
  },
});
