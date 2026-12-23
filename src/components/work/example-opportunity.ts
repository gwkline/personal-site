/** One made-up notice, followed through every GovDash drawing. */
export const exampleOpportunity = {
  agency: "Federal health agency",
  due: "21 days",
  naics: "541512",
  notice: "EX-2041",
  setAside: "Small business",
  title: "Health records modernization",
} as const;

export interface RankedExample {
  /** Share of the relevance track, 0 to 1. Drawn, never printed. */
  fit: number;
  /** Position by posting time, newest last. */
  posted: number;
  title: string;
  tracked?: boolean;
}

export const rankedExamples: readonly RankedExample[] = [
  { fit: 0.94, posted: 5, title: exampleOpportunity.title, tracked: true },
  { fit: 0.71, posted: 2, title: "Claims data platform support" },
  { fit: 0.52, posted: 4, title: "Clinic network upgrade" },
  { fit: 0.3, posted: 1, title: "Records storage facility lease" },
  { fit: 0.14, posted: 3, title: "Grounds maintenance" },
];
