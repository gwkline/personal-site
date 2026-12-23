/** Example results, listed by where each sat before and after. */
export interface RankMove {
  after: number;
  before: number;
  relevant: boolean;
}

export const exampleMoves: readonly RankMove[] = [
  { after: 1, before: 2, relevant: true },
  { after: 2, before: 3, relevant: true },
  { after: 4, before: 6, relevant: true },
  { after: 3, before: 1, relevant: false },
  { after: 5, before: 4, relevant: false },
  { after: 6, before: 5, relevant: false },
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

const relevant = exampleMoves.filter((move) => move.relevant);
export const exampleNdcg = {
  after: getNdcg(relevant.map((move) => move.after)),
  before: getNdcg(relevant.map((move) => move.before)),
};
