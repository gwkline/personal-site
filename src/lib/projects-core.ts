import type { ProjectCopy } from "../content/copy";
import { loadMarkdownEntries, requireFrontmatterString } from "./markdown";

export interface Project {
  slug: string;
  title: string;
  role: string;
  period: string;
  summary: string;
  description?: string;
  tech: string[];
  type: "work" | "personal" | "oss";
  highlighted?: boolean;
  /** Measured outcomes, each written "value | what it measures". */
  metrics: ProjectMetric[];
  links?: {
    live?: string;
    github?: string;
  };
}
export interface ProjectMetric {
  label: string;
  value: string;
}

const parseMetrics = (raw: unknown): ProjectMetric[] => {
  if (!Array.isArray(raw)) {
    return [];
  }
  const metrics: ProjectMetric[] = [];
  for (const entry of raw) {
    const [value, label] = String(entry)
      .split("|")
      .map((part) => part.trim());
    if (value && label) {
      metrics.push({ label, value });
    }
  }
  return metrics;
};

const projectOrder = [
  "govdash-capture-cloud",
  "whop-backend",
  "gorjian-platform",
  "pm-ivas",
  "plantry",
  "full-stack-skeleton",
  "artestian",
  "personal-site",
];

export const buildProjects = (files: Record<string, string>): Project[] => {
  const allProjectsUnordered: Project[] = loadMarkdownEntries(files).map(
    ({ data, markdown, slug }) => ({
      description: markdown,
      highlighted: data.highlighted === true,
      links: data.links as Project["links"],
      metrics: parseMetrics(data.metrics),
      period: requireFrontmatterString(data, "period"),
      role: requireFrontmatterString(data, "role"),
      slug,
      summary: requireFrontmatterString(data, "summary"),
      tech: (data.tech ?? []) as string[],
      title: requireFrontmatterString(data, "title"),
      type: requireFrontmatterString(data, "type") as Project["type"],
    })
  );
  const projectMap = new Map<string, Project>();
  for (const project of allProjectsUnordered) {
    projectMap.set(project.slug, project);
  }
  // Return projects in the defined order, then any remaining projects
  const orderedProjects: Project[] = [];
  for (const slug of projectOrder) {
    const project = projectMap.get(slug);
    if (project) {
      orderedProjects.push(project);
      projectMap.delete(slug);
    }
  }
  for (const project of projectMap.values()) {
    orderedProjects.push(project);
  }
  return orderedProjects;
};

const formatSectionsMarkdown = (sections: ProjectCopy["sections"]): string =>
  sections
    .map(({ body, point, topic }) => {
      const heading = point ? `${topic}: ${point}` : topic;
      return `## ${heading}\n\n${body}`;
    })
    .join("\n\n");

export const buildProjectsFromCopy = (
  entries: readonly ProjectCopy[]
): Project[] =>
  entries.map((entry) => ({
    description: formatSectionsMarkdown(entry.sections),
    highlighted: entry.highlighted === true,
    links: entry.links,
    metrics: entry.metrics.map((metric) => ({ ...metric })),
    period: entry.period,
    role: entry.role,
    slug: entry.slug,
    summary: entry.summary,
    tech: [...entry.tech],
    title: entry.title,
    type: entry.type,
  }));
