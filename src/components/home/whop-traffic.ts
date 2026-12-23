/** 7k requests a minute is about 117 every second: one bar each. */
export const REQUESTS_PER_SECOND = 117;
export const BEFORE_COUNT = Math.floor(REQUESTS_PER_SECOND / 2);
const REMAINING_SHARE = 0.3;
const OLD_AVERAGE = 100;
/** Repeating offsets that sum to zero, so each side keeps its average. */
const JITTER = [-0.06, 0.09, -0.13, 0.04, 0.17, -0.09, 0.02, -0.15, 0.11];

export interface TrafficBar {
  isAfter: boolean;
  /** Response time as a percentage of the old average. */
  time: number;
}

/** Both halves replay the same requests, so any pair shows the same drop. */
export const TRAFFIC: readonly TrafficBar[] = Array.from(
  { length: REQUESTS_PER_SECOND },
  (_, index) => {
    const isAfter = index >= BEFORE_COUNT;
    const position = isAfter ? index - BEFORE_COUNT : index;
    const wobble = JITTER[position % JITTER.length] ?? 0;
    const average = OLD_AVERAGE * (isAfter ? REMAINING_SHARE : 1);
    return { isAfter, time: average * (1 + wobble) };
  }
);

/** The same request before and after the work, from either of its bars. */
export const requestPair = (index: number) => {
  const position = Math.min(
    index >= BEFORE_COUNT ? index - BEFORE_COUNT : index,
    BEFORE_COUNT - 1
  );
  const after = position + BEFORE_COUNT;
  return {
    after,
    afterTime: Math.round(TRAFFIC[after]?.time ?? 0),
    before: position,
    beforeTime: Math.round(TRAFFIC[position]?.time ?? 0),
  };
};
