import type { ComponentType } from "react";

import { PROJECTS_COPY } from "@/content/copy";

import { DurableRunScene } from "./durable-run-scene";
import { OpportunityWalkthrough } from "./opportunity-walkthrough";
import {
  BackendScene,
  EnrichmentScene,
  GenerationScene,
  GroceryScene,
  HomelabDeployScene,
  MappingScene,
  OutreachScene,
  PublicApiScene,
  StackScene,
  TimeoutScene,
} from "./project-scenes";
import { RankingScene } from "./ranking-scene";

export interface CaseStudy {
  /** What changed because of the work. Opens the page. */
  outcome: string;
  /** Drawings, keyed by the topic of the markdown section they belong to. */
  scenes: Record<string, ComponentType>;
}

const scenesBySlug: Record<string, Record<string, ComponentType>> = {
  artestian: { How: GenerationScene },
  "full-stack-skeleton": { Stack: StackScene },
  "gorjian-platform": { Data: EnrichmentScene, Outreach: OutreachScene },
  "govdash-capture-cloud": {
    Discover: OpportunityWalkthrough,
    Harness: DurableRunScene,
    Ranking: RankingScene,
  },
  homelab: { Deploy: HomelabDeployScene },
  "personal-site": {},
  plantry: { Planning: GroceryScene },
  "pm-ivas": { Mapping: MappingScene },
  "whop-backend": {
    Backend: BackendScene,
    Database: TimeoutScene,
    "Public API": PublicApiScene,
  },
};

export const caseStudies: Record<string, CaseStudy> = Object.fromEntries(
  PROJECTS_COPY.map((project) => [
    project.slug,
    {
      outcome: project.outcome,
      scenes: scenesBySlug[project.slug] ?? {},
    },
  ])
);
