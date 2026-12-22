import { describe, expect, it } from "vitest";

import {
  parseContributionsGraphql,
  parseContributionsHtml,
} from "../../convex/lib/contributions";

const cell = (id: string, date: string) =>
  `<td tabindex="0" data-ix="0" aria-selected="false" style="width: 10px" data-date="${date}" id="${id}" data-level="2" role="gridcell" class="ContributionCalendar-day"></td>`;
const tip = (id: string, text: string) =>
  `<tool-tip id="tooltip-${id}" for="${id}" popover="manual" class="sr-only position-absolute">${text}</tool-tip>`;

describe("parseContributionsHtml", () => {
  it("reads counts in date order whatever order the cells arrive in", () => {
    // GitHub lays the table out by weekday rows, so dates are interleaved.
    const html = [
      cell("c-0-0", "2026-03-01"),
      cell("c-0-1", "2026-03-03"),
      cell("c-1-0", "2026-03-02"),
      tip("c-0-0", "No contributions on March 1st."),
      tip("c-0-1", "1,245 contributions on March 3rd."),
      tip("c-1-0", "1 contribution on March 2nd."),
    ].join("\n");

    expect(parseContributionsHtml(html)).toEqual({
      counts: [0, 1, 1245],
      start: "2026-03-01",
      total: 1246,
    });
  });

  it("fills a missing day with zero", () => {
    const html = [
      cell("a", "2026-03-01"),
      cell("b", "2026-03-03"),
      tip("a", "2 contributions on March 1st."),
      tip("b", "3 contributions on March 3rd."),
    ].join("");
    expect(parseContributionsHtml(html)?.counts).toEqual([2, 0, 3]);
  });

  it("returns null when the page has no calendar", () => {
    expect(parseContributionsHtml("<html>Not Found</html>")).toBeNull();
  });
});

describe("parseContributionsGraphql", () => {
  it("flattens weeks into one count per day", () => {
    const payload = {
      data: {
        user: {
          contributionsCollection: {
            contributionCalendar: {
              weeks: [
                {
                  contributionDays: [
                    { contributionCount: 4, date: "2026-03-01" },
                    { contributionCount: 0, date: "2026-03-02" },
                  ],
                },
                {
                  contributionDays: [
                    { contributionCount: 245, date: "2026-03-03" },
                  ],
                },
              ],
            },
          },
        },
      },
    };
    expect(parseContributionsGraphql(payload)).toEqual({
      counts: [4, 0, 245],
      start: "2026-03-01",
      total: 249,
    });
  });

  it("returns null for an error response", () => {
    expect(parseContributionsGraphql({ errors: [{}] })).toBeNull();
    expect(parseContributionsGraphql(null)).toBeNull();
  });
});
