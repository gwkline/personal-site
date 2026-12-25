import type { ComponentType } from "react";

import { PROJECTS_COPY } from "@/content/copy";

import type { CaseSection } from "./case-sections";
import { GovdashSpine } from "./govdash-spine";
import {
  BackendScene,
  EnrichmentScene,
  GenerationScene,
  GroceryScene,
  MappingScene,
  OutreachScene,
  PublicApiScene,
  StackScene,
  TimeoutScene,
} from "./project-scenes";

export interface CaseStudy {
  /** Lays the sections out itself, in place of the prose-and-figure column. */
  Body?: ComponentType<{ sections: CaseSection[] }>;
  /** What changed because of the work. Opens the page. */
  outcome: string;
  /** Drawings, keyed by the topic of the markdown section they belong to. */
  scenes: Record<string, ComponentType>;
}

const outcomesBySlug = Object.fromEntries(
  PROJECTS_COPY.map((project) => [project.slug, project.outcome])
);

const studyConfig: Record<string, Omit<CaseStudy, "outcome">> = {
  artestian: {
    scenes: { How: GenerationScene },
  },
  "full-stack-skeleton": {
    scenes: { Stack: StackScene },
  },
  "gorjian-platform": {
    scenes: { Data: EnrichmentScene, Outreach: OutreachScene },
  },
  "govdash-capture-cloud": {
    Body: GovdashSpine,
    scenes: {},
  },
  "personal-site": {
    scenes: {},
  },
  plantry: {
    scenes: { Planning: GroceryScene },
  },
  "pm-ivas": {
    scenes: { Mapping: MappingScene },
  },
  "whop-backend": {
    scenes: {
      Backend: BackendScene,
      Database: TimeoutScene,
      "Public API": PublicApiScene,
    },
  },
};

export const caseStudies: Record<string, CaseStudy> = Object.fromEntries(
  Object.entries(studyConfig).map(([slug, config]) => [
    slug,
    {
      ...config,
      outcome: outcomesBySlug[slug] ?? "",
    },
  ])
);
