export interface CaseSection {
  body: string;
  heading: string;
}

const SECTION_BREAK = /^## /mu;

/** Splits a project's markdown on its second-level headings. Text before the
 * first heading comes back with an empty heading. */
export const splitCaseSections = (markdown = ""): CaseSection[] => {
  const [lead = "", ...parts] = markdown.split(SECTION_BREAK);
  const sections = parts.map((part) => {
    const [heading = "", ...body] = part.split("\n");
    return { body: body.join("\n").trim(), heading: heading.trim() };
  });
  return lead.trim()
    ? [{ body: lead.trim(), heading: "" }, ...sections]
    : sections;
};

/** "Ranking: the right ones first" names the topic, then makes the point. */
export const getSectionTopic = ({ heading }: CaseSection): string =>
  heading.split(":")[0].trim();
