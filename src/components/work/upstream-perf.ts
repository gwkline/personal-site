export interface Benchmark {
  after: number;
  before: number;
  label: string;
}

/** TypeScript instantiation counts published in the ts-pattern 5.9.1 release notes. */
export const benchmarks: readonly [Benchmark, ...Benchmark[]] = [
  { after: 447_609, before: 2_470_005, label: "400 literals" },
  { after: 240_909, before: 788_205, label: "200 literals" },
  { after: 319_005, before: 488_507, label: "20 object types" },
];

export const CELL_SIZE = 10_000;

const PERCENT = 100;

export const getReduction = ({ after, before }: Benchmark): number =>
  Math.round((1 - after / before) * PERCENT);

export const getCells = (count: number): number =>
  Math.round(count / CELL_SIZE);
