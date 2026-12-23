import type { ComponentType } from "react";

import { DurableRunScene } from "./durable-run-scene";
import { OpportunityWalkthrough } from "./opportunity-walkthrough";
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
import { RankingScene } from "./ranking-scene";

export interface CaseStudy {
  /** What changed because of the work. Opens the page. */
  outcome: string;
  /** Drawings, keyed by the topic of the markdown section they belong to. */
  scenes: Record<string, ComponentType>;
}

export const caseStudies: Record<string, CaseStudy> = {
  artestian: {
    outcome: "Test files generated from your own examples and types",
    scenes: { How: GenerationScene },
  },
  "full-stack-skeleton": {
    outcome: "A dockerized starting point for full-stack web apps",
    scenes: { Stack: StackScene },
  },
  "gorjian-platform": {
    outcome: "Email outreach ran on about 85% less compute",
    scenes: { Data: EnrichmentScene, Outreach: OutreachScene },
  },
  "govdash-capture-cloud": {
    outcome:
      "New government opportunities reached customers in under five minutes",
    scenes: {
      Agents: DurableRunScene,
      Discover: OpportunityWalkthrough,
      Ranking: RankingScene,
    },
  },
  "personal-site": {
    outcome: "The site you are reading",
    scenes: {},
  },
  plantry: {
    outcome: "A week of meals becomes a grocery list",
    scenes: { Planning: GroceryScene },
  },
  "pm-ivas": {
    outcome: "Drone footage mapped onto a 2D plane for mission recon",
    scenes: { Mapping: MappingScene },
  },
  "whop-backend": {
    outcome: "Ten key transactions took 70% less time",
    scenes: {
      Backend: BackendScene,
      Database: TimeoutScene,
      "Public API": PublicApiScene,
    },
  },
};
