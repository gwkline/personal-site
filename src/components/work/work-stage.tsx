import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import type { Project } from "@/lib/projects";
import { cn } from "@/lib/utils";

import { caseStudies } from "./case-studies";
import { previewScenes } from "./preview-scenes";
import { getProjectTone } from "./project-tones";

import "./work-motion.css";

const NUMBER = /\d+/u;

export const getOutcome = (project: Project): string =>
  caseStudies[project.slug]?.outcome ?? project.summary;

/** The first metric whose number the outcome does not already state. */
const getSupportingMetric = (
  project: Project
): Project["metrics"][number] | undefined => {
  const outcome = getOutcome(project);
  return project.metrics.find(({ value }) => {
    const [number] = NUMBER.exec(value) ?? [];
    return !(number && outcome.includes(number));
  });
};

const SceneFrame = ({
  isActive,
  project,
}: {
  isActive: boolean;
  project: Project;
}) => {
  const Art = previewScenes[project.slug];
  if (!Art) {
    return null;
  }
  return (
    <div
      aria-hidden="true"
      className={cn(
        "absolute inset-0 select-none overflow-hidden bg-sunken opacity-0 transition-opacity duration-slow data-active:z-10 data-active:opacity-100",
        getProjectTone(project.slug)
      )}
      data-active={isActive ? "" : undefined}
    >
      <div className="absolute inset-0 opacity-80 transition-opacity duration-slow bg-[radial-gradient(90%_80%_at_80%_0%,color-mix(in_oklab,var(--tone)_22%,transparent),transparent)] group-hover/stage:opacity-100" />
      <Art />
    </div>
  );
};

const StageCaption = ({
  isLead = false,
  project,
}: {
  isLead?: boolean;
  project: Project;
}) => {
  const metric = getSupportingMetric(project);
  return (
    <div className="flex items-end justify-between gap-6 p-5 sm:p-6">
      <div className="min-w-0">
        <p className="text-muted-foreground text-sm">
          {isLead ? project.title : project.role}
        </p>
        <p className="mt-1.5 text-balance font-medium text-xl sm:text-2xl lg:min-h-16">
          {getOutcome(project)}
        </p>
        {isLead ? (
          <p className="mt-2 text-muted-foreground text-sm">
            {project.role}
            <span className="block">{project.period}</span>
          </p>
        ) : null}
        <p className="mt-2 text-muted-foreground text-sm lg:min-h-5">
          {metric ? (
            <>
              <span className="font-medium text-foreground">
                {metric.value}
              </span>{" "}
              {metric.label}
            </>
          ) : null}
        </p>
      </div>
      <ArrowRight
        aria-hidden="true"
        className="mb-0.5 size-4 shrink-0 text-muted-foreground transition-[color,transform] duration-base group-hover/stage:translate-x-0.5 group-hover/stage:text-foreground"
      />
    </div>
  );
};

const STAGE =
  "group/stage block overflow-hidden rounded-2xl border bg-card transition-colors duration-base hover:border-foreground/20";

/** Every scene stays mounted, so moving between rows is a crossfade. */
export const WorkStage = ({
  active,
  projects,
}: {
  active: Project;
  projects: Project[];
}) => (
  <Link className={STAGE} params={{ slug: active.slug }} to="/work/$slug">
    <div className="relative aspect-[74/44] border-b">
      {projects.map((project) => (
        <SceneFrame
          isActive={project.slug === active.slug}
          key={project.slug}
          project={project}
        />
      ))}
    </div>
    <div
      className="fade-in-0 slide-in-from-bottom-1 animate-in duration-slow"
      key={active.slug}
    >
      <StageCaption project={active} />
    </div>
  </Link>
);

/** The first project as a card, for screens too narrow for the stage. */
export const WorkLead = ({ project }: { project: Project }) => (
  <Link className={STAGE} params={{ slug: project.slug }} to="/work/$slug">
    <div className="relative h-72 border-b sm:h-96">
      <SceneFrame isActive project={project} />
    </div>
    <StageCaption isLead project={project} />
  </Link>
);
