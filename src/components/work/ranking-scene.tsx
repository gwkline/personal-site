import { cn } from "@/lib/utils";

import { exampleMoves, exampleNdcg, getDiscount } from "./ranking-lift";
import { Bars, Scene } from "./scene";

const BASELINE_INDEX = 100;
const IMPROVED_INDEX = 140;
const DECIMALS = 2;
const ROW = 44;
const WIDTH = 100;
const HEIGHT = exampleMoves.length * ROW;

const getRowCenter = (rank: number): number => (rank - 0.5) * ROW;

const RankColumn = ({ side }: { side: "after" | "before" }) => (
  <ol>
    {exampleMoves
      .toSorted((left, right) => left[side] - right[side])
      .map((move) => (
        <li
          className={cn(
            "flex h-11 items-center gap-2.5 text-sm",
            side === "before" && "flex-row-reverse",
            move.relevant ? "font-medium" : "text-muted-foreground"
          )}
          key={move[side]}
        >
          <span
            aria-hidden="true"
            className={cn(
              "size-2.5 shrink-0 rounded-full",
              move.relevant ? "bg-primary" : "bg-fill-4"
            )}
          />
          <span className="w-3 text-center">{move[side]}</span>
          <span className="sr-only">
            {move.relevant ? "Relevant" : "Not relevant"}
          </span>
          {side === "after" ? (
            <span className="ml-auto font-normal text-muted-foreground">
              {(move.relevant ? getDiscount(move.after) : 0).toFixed(DECIMALS)}
            </span>
          ) : null}
        </li>
      ))}
  </ol>
);

export const RankingScene = () => (
  <Scene
    caption={`nDCG adds up what each relevant result's position is worth, then divides by the best possible order. This example rises from ${exampleNdcg.before.toFixed(DECIMALS)} to ${exampleNdcg.after.toFixed(DECIMALS)}. The index sets Discover's earlier ranking to ${BASELINE_INDEX}; it is not an absolute score.`}
    title="What the ranking lift measures"
  >
    <div className="grid gap-12 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-16">
      <div>
        <div className="grid grid-cols-[2.5rem_minmax(0,1fr)_7rem] text-muted-foreground text-xs">
          <p>Before</p>
          <p className="flex items-center justify-center gap-2">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-primary"
            />
            Relevant
          </p>
          <p className="flex justify-between">
            After <span>Worth</span>
          </p>
        </div>
        <div className="mt-3 grid grid-cols-[2.5rem_minmax(0,1fr)_7rem]">
          <RankColumn side="before" />
          <div className="relative">
            <svg
              aria-hidden="true"
              className="absolute inset-0 size-full"
              fill="none"
              preserveAspectRatio="none"
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            >
              {exampleMoves
                .toSorted(
                  (left, right) =>
                    Number(left.relevant) - Number(right.relevant)
                )
                .map(({ after, before, relevant }) => (
                  <path
                    d={`M0 ${getRowCenter(before)}C50 ${getRowCenter(before)} 50 ${getRowCenter(after)} ${WIDTH} ${getRowCenter(after)}`}
                    key={before}
                    stroke={relevant ? "var(--primary)" : "var(--foreground)"}
                    strokeOpacity={relevant ? 1 : 0.2}
                    strokeWidth={relevant ? 2.5 : 1.5}
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
            </svg>
          </div>
          <RankColumn side="after" />
        </div>
      </div>
      <div className="flex flex-col justify-between gap-8 border-t pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-12">
        <div>
          <p className="text-muted-foreground text-sm">Measured on Discover</p>
          <p className="mt-3 font-heading font-medium text-6xl text-primary sm:text-7xl">
            ~40%
          </p>
          <p className="mt-3 text-sm">higher nDCG than the earlier ranking</p>
        </div>
        <Bars
          bars={[
            {
              label: "Earlier ranking",
              share: BASELINE_INDEX / IMPROVED_INDEX,
              value: String(BASELINE_INDEX),
            },
            {
              accent: true,
              label: "Improved ranking",
              share: 1,
              value: `~${IMPROVED_INDEX}`,
            },
          ]}
        />
      </div>
    </div>
  </Scene>
);
