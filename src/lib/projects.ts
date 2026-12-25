import { PROJECTS_COPY } from "@/content/copy";

import type { Project } from "./projects-core";
import { buildProjectsFromCopy } from "./projects-core";

export type { Project } from "./projects-core";

const allProjectsOrdered = buildProjectsFromCopy(PROJECTS_COPY);

export const getProjects = (): Project[] => allProjectsOrdered;

export const getProjectBySlug = (slug: string): Project | undefined =>
  allProjectsOrdered.find((project) => project.slug === slug);

const typeOrder: Project["type"][] = ["work", "personal", "oss"];
const allProjectsByType = allProjectsOrdered.toSorted(
  (a, b) => typeOrder.indexOf(a.type) - typeOrder.indexOf(b.type)
);

/** The order the Work index reads in: professional, personal, open source. */
export const getProjectsInIndexOrder = (): Project[] => allProjectsByType;
