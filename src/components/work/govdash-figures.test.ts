import { describe, expect, it } from "vitest";

import {
  getKeptFiles,
  getSpanStatus,
  getTraceSummary,
  TRACE_LENGTH,
  traceSpans,
} from "./agent-trace";
import {
  charge,
  getRequest,
  getResponse,
  OPENING_BALANCE,
  openingLedger,
  operations,
} from "./api-ledger";
import { projectTones } from "./project-tones";
import { benchmarks, getReduction } from "./upstream-perf";

const getStatuses = (cancelAt: number) =>
  traceSpans.map((span) => getSpanStatus(span, cancelAt));

describe("agent trace", () => {
  it("stops what is running and starts nothing after it", () => {
    expect(getStatuses(9)).toEqual([
      "interrupted",
      "done",
      "interrupted",
      "interrupted",
      "skipped",
      "skipped",
    ]);
    expect(getTraceSummary(9)).toBe(
      "db.query and sandbox.exec stopped mid-flight, and 2 later steps never started."
    );
  });

  it("finishes every span when nobody cancels", () => {
    expect(new Set(getStatuses(TRACE_LENGTH))).toEqual(new Set(["done"]));
  });

  it("keeps only the files written before the cancel", () => {
    expect(getKeptFiles(9)).toEqual([]);
    expect(getKeptFiles(16)).toEqual(["notes.md"]);
    expect(getKeptFiles(TRACE_LENGTH)).toEqual(["notes.md", "draft.md"]);
  });
});

describe("api explorer", () => {
  const [search] = operations;

  it("refuses a call outside the granted scopes", () => {
    expect(getResponse(search, []).status).toBe("403 Forbidden");
    expect(getResponse(search, [search.scope]).isAllowed).toBe(true);
  });

  it("describes the same operation for both surfaces", () => {
    expect(getRequest(search, "rest")).toBe(
      "GET /v1/opportunities?query=health+records"
    );
    expect(getRequest(search, "mcp")).toContain(
      '"name": "search_opportunities"'
    );
  });

  it("spends prepaid credits before metering the rest", () => {
    const costly = { ...search, credits: OPENING_BALANCE - 1 };
    const first = charge(openingLedger, costly);
    const second = charge(first, costly);
    expect(first.entries[0]).toMatchObject({
      credits: OPENING_BALANCE - 1,
      metered: 0,
    });
    expect(second.balance).toBe(0);
    expect(second.entries[0]).toMatchObject({
      credits: 1,
      metered: OPENING_BALANCE - 2,
    });
  });
});

describe("upstream benchmarks", () => {
  it("matches the reductions in the release notes", () => {
    expect(benchmarks.map(getReduction)).toEqual([82, 69, 35]);
  });
});

describe("projectTones", () => {
  it("draws GovDash in blue and Whop in orange", () => {
    expect(projectTones["govdash-capture-cloud"]).toBe("blue");
    expect(projectTones["whop-backend"]).toBe("orange");
  });
});
