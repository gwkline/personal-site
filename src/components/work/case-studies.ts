import type { ComponentType } from "react";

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
    Body: GovdashSpine,
    outcome: "The harness, API, and pipeline GovDash runs on",
    scenes: {},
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
    outcome:
      "Ten core transactions cut 70% in latency, unlocking a 7.5s timeout",
    scenes: {
      Backend: BackendScene,
      Database: TimeoutScene,
      "Public API": PublicApiScene,
    },
  },
};
