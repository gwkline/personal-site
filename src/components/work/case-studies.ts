import type { ComponentType } from "react";

import { AgentTraceScene } from "./agent-trace-scene";
import { ApiExplorerScene } from "./api-explorer-scene";
import { FactoryScene } from "./factory-scene";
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
import { UpstreamPerfScene } from "./upstream-perf-scene";

export interface CaseStudy {
  /** What changed because of the work. Opens the page. */
  outcome: string;
  /** Drawings, keyed by the topic of the markdown section they belong to. */
  scenes: Record<string, ComponentType>;
}

export const caseStudies: Record<string, CaseStudy> = {
  artestian: {
    outcome: "Test suites generated from your own examples and types",
    scenes: { How: GenerationScene },
  },
  "full-stack-skeleton": {
    outcome: "A typed, dockerized starting point from Next.js to Go",
    scenes: { Stack: StackScene },
  },
  "gorjian-platform": {
    outcome: "Automated outreach on 85% less compute and 30%+ replies",
    scenes: { Data: EnrichmentScene, Outreach: OutreachScene },
  },
  "govdash-capture-cloud": {
    outcome: "AI agents, a public API, and the factory that ships them",
    scenes: {
      "Agent harness": AgentTraceScene,
      Discover: OpportunityWalkthrough,
      Performance: UpstreamPerfScene,
      "Public API": ApiExplorerScene,
      "Software factory": FactoryScene,
    },
  },
  "personal-site": {
    outcome: "The site you are reading",
    scenes: {},
  },
  plantry: {
    outcome: "A week of meals turned into one clean grocery list",
    scenes: { Planning: GroceryScene },
  },
  "pm-ivas": {
    outcome: "Drone footage mapped onto a 2D plane for mission recon",
    scenes: { Mapping: MappingScene },
  },
  "whop-backend": {
    outcome: "Ten core transactions cut by 70%, unlocking a 7.5s timeout",
    scenes: {
      Backend: BackendScene,
      Database: TimeoutScene,
      "Public API": PublicApiScene,
    },
  },
};
