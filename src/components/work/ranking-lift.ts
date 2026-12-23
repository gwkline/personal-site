import { exampleOpportunity } from "./example-opportunity";

/** Example results, listed by where each sat before and after. */
export interface RankMove {
  after: number;
  before: number;
  relevant: boolean;
  title: string;
}

export const exampleMoves: readonly RankMove[] = [
  { after: 1, before: 2, relevant: true, title: exampleOpportunity.title },
  {
    after: 2,
    before: 3,
    relevant: true,
    title: "Claims data platform support",
  },
  {
    after: 4,
    before: 6,
    relevant: true,
    title: "Appointment scheduling support",
  },
  {
    after: 3,
    before: 1,
    relevant: false,
    title: "Records storage facility lease",
  },
  { after: 5, before: 4, relevant: false, title: "Grounds maintenance" },
  { after: 6, before: 5, relevant: false, title: "Vehicle parts supply" },
];

/** The position discount in the standard nDCG definition. */
export const getDiscount = (rank: number): number => 1 / Math.log2(rank + 1);

const sumDiscounts = (ranks: number[]): number => {
  let total = 0;
  for (const rank of ranks) {
    total += getDiscount(rank);
  }
  return total;
};

/** nDCG with yes-or-no relevance: the score over the best possible score. */
export const getNdcg = (relevantRanks: number[]): number =>
  sumDiscounts(relevantRanks) /
  sumDiscounts(relevantRanks.map((_, position) => position + 1));

/** What a set of results adds to the score before and after the change.
 * Results that are not relevant are worth nothing at any position. */
export const getWorth = (
  moves: readonly RankMove[]
): { after: number; before: number } => {
  const scored = moves.filter((move) => move.relevant);
  return {
    after: sumDiscounts(scored.map((move) => move.after)),
    before: sumDiscounts(scored.map((move) => move.before)),
  };
};

const relevant = exampleMoves.filter((move) => move.relevant);
export const exampleNdcg = {
  after: getNdcg(relevant.map((move) => move.after)),
  before: getNdcg(relevant.map((move) => move.before)),
};
