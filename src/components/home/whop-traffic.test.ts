import { describe, expect, it } from "vitest";

import {
  BEFORE_COUNT,
  REQUESTS_PER_SECOND,
  requestPair,
  TRAFFIC,
} from "./whop-traffic";

describe("requestPair", () => {
  it("shows the measured 70% drop for every request", () => {
    for (let index = 0; index < REQUESTS_PER_SECOND; index += 1) {
      const pair = requestPair(index);
      const before = TRAFFIC[pair.before];
      const after = TRAFFIC[pair.after];
      expect(before?.isAfter).toBe(false);
      expect(after?.isAfter).toBe(true);
      expect((after?.time ?? 0) / (before?.time ?? 1)).toBeCloseTo(0.3, 5);
    }
  });

  it("finds the same pair from either of its bars", () => {
    expect(requestPair(BEFORE_COUNT + 7)).toEqual(requestPair(7));
  });

  it("keeps the unpaired last bar inside the chart", () => {
    expect(requestPair(REQUESTS_PER_SECOND - 1).before).toBe(BEFORE_COUNT - 1);
  });
});
