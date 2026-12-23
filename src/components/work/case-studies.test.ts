import { describe, expect, it } from "vitest";

import { getProjects } from "@/lib/projects";

import { getSectionTopic, splitCaseSections } from "./case-sections";
import { caseStudies } from "./case-studies";

describe("splitCaseSections", () => {
  it("splits on second-level headings only", () => {
    expect(
      splitCaseSections("## One: first\n\nBody.\n\n### Deeper\n\n## Two\nMore.")
    ).toEqual([
      { body: "Body.\n\n### Deeper", heading: "One: first" },
      { body: "More.", heading: "Two" },
    ]);
  });

  it("keeps text that has no heading", () => {
    expect(splitCaseSections("Just prose.")).toEqual([
      { body: "Just prose.", heading: "" },
    ]);
    expect(splitCaseSections()).toEqual([]);
  });
});

describe("caseStudies", () => {
  it.each(getProjects().map((project) => [project.slug, project] as const))(
    "%s has an outcome and a section for every scene",
    (slug, project) => {
      const topics = splitCaseSections(project.description).map(
        getSectionTopic
      );
      const study = caseStudies[slug];
      expect(study?.outcome).toBeTruthy();
      for (const topic of Object.keys(study?.scenes ?? {})) {
        expect(topics).toContain(topic);
      }
    }
  );
});
