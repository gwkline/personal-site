import { describe, expect, it } from "vitest";

import { buildProjects } from "./projects-core";

const projectFile = (metrics: string[]): Record<string, string> => ({
  "/src/content/projects/sample.md": [
    "---",
    'title: "Sample"',
    'role: "Engineer @ Sample"',
    'period: "2024"',
    'summary: "A sample project."',
    "tech:",
    "  - Go",
    ...(metrics.length > 0 ? ["metrics:", ...metrics] : []),
    "type: work",
    "---",
    "Body.",
  ].join("\n"),
});

describe("buildProjects metrics", () => {
  it("splits each metric into a value and what it measures", () => {
    const [project] = buildProjects(
      projectFile([
        '  - "1M+ | monthly active users"',
        '  - "< 30 ms | API response"',
      ])
    );
    expect(project.metrics).toEqual([
      { label: "monthly active users", value: "1M+" },
      { label: "API response", value: "< 30 ms" },
    ]);
  });

  it("drops entries without both halves", () => {
    const [project] = buildProjects(
      projectFile(['  - "no separator"', '  - "7k | requests per minute"'])
    );
    expect(project.metrics).toEqual([
      { label: "requests per minute", value: "7k" },
    ]);
  });

  it("defaults to no metrics", () => {
    const [project] = buildProjects(projectFile([]));
    expect(project.metrics).toEqual([]);
  });
});
