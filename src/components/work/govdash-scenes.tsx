import { Check, RotateCw } from "lucide-react";

import { cn } from "@/lib/utils";

import { Bars, Flow, Panel, Scene } from "./scene";

const TextLine = ({ className }: { className?: string }) => (
  <span className={cn("block h-1.5 rounded-full bg-fill-2", className)} />
);

const Tracked = ({ label }: { label: string }) => (
  <span className="flex items-center gap-2 text-xs">
    <span className="size-1.5 shrink-0 rounded-full bg-primary" />
    {label}
  </span>
);

const SourceArt = () => (
  <Panel className="flex h-32 flex-col gap-2.5 p-3">
    <Tracked label="New opportunity" />
    <TextLine className="w-full" />
    <TextLine className="w-11/12" />
    <TextLine className="w-full" />
    <TextLine className="w-4/5" />
    <TextLine className="w-1/2" />
  </Panel>
);

const IngestionArt = () => (
  <Panel className="h-32">
    <div className="border-b px-3 py-2.5">
      <Tracked label="Opportunity record" />
    </div>
    <div className="grid grid-cols-[2.5rem_minmax(0,1fr)] items-center gap-x-3 gap-y-3 px-3 py-4">
      <TextLine className="w-8" />
      <TextLine className="w-full bg-fill-3" />
      <TextLine className="w-6" />
      <TextLine className="w-2/3 bg-fill-3" />
      <TextLine className="w-10" />
      <TextLine className="w-4/5 bg-fill-3" />
    </div>
  </Panel>
);

const RANKED_ROWS = ["1", "2", "3", "4"] as const;
const RANKED_WIDTHS: Record<(typeof RANKED_ROWS)[number], string> = {
  "1": "w-full bg-primary",
  "2": "w-3/4 bg-fill-4",
  "3": "w-1/2 bg-fill-3",
  "4": "w-1/3 bg-fill-3",
};

const RankingArt = () => (
  <Panel className="flex h-32 flex-col justify-around p-3">
    {RANKED_ROWS.map((rank) => (
      <span className="flex items-center gap-3 text-xs" key={rank}>
        <span className="w-2 text-muted-foreground">{rank}</span>
        <TextLine className={RANKED_WIDTHS[rank]} />
      </span>
    ))}
  </Panel>
);

const DeliveryArt = () => (
  <Panel className="h-32 overflow-hidden" title="Recommended">
    <div className="border-b bg-fill-1 px-3 py-2.5">
      <Tracked label="New opportunity" />
    </div>
    <div className="space-y-3 px-3 py-3">
      <TextLine className="w-4/5" />
      <TextLine className="w-3/5" />
    </div>
  </Panel>
);

export const DiscoverScene = () => (
  <Scene
    caption="The orange mark follows one opportunity through the system. A diagram of the path, not a product screenshot."
    title="How Discover works"
  >
    <Flow
      stages={[
        {
          art: <SourceArt />,
          detail: "An opportunity is posted.",
          name: "Source",
        },
        {
          art: <IngestionArt />,
          detail: "Discover picks it up and stores it.",
          name: "Ingestion",
        },
        {
          art: <RankingArt />,
          detail: "Models order it by relevance.",
          name: "Ranking",
        },
        {
          art: <DeliveryArt />,
          detail: "It reaches the customer.",
          name: "Delivery",
        },
      ]}
    />
    <div className="mt-8 flex items-center gap-4 text-sm">
      <span aria-hidden="true" className="h-2 flex-1 border-b border-l" />
      <p>
        <span className="font-medium">Under 5 minutes</span>
        <span className="text-muted-foreground"> end to end</span>
      </p>
      <span aria-hidden="true" className="h-2 flex-1 border-r border-b" />
    </div>
  </Scene>
);

const DISCOUNT_RANKS = [1, 2, 3, 4, 5] as const;
const DISCOUNT_DECIMALS = 2;
const PERCENT = 100;
/** The discount in the standard nDCG definition. */
const getDiscount = (rank: number): number => 1 / Math.log2(rank + 1);

const BASELINE_INDEX = 100;
const IMPROVED_INDEX = 140;

export const RankingScene = () => (
  <Scene
    caption="nDCG rewards putting relevant results near the top. The lift is relative to the earlier ranking, set to 100 here; it is not an absolute score."
    title="What the ranking lift measures"
  >
    <div className="grid gap-10 md:grid-cols-2 md:gap-14">
      <div>
        <p className="font-medium text-sm">What each position is worth</p>
        <ol className="mt-5 flex h-36 items-end gap-2 sm:gap-3">
          {DISCOUNT_RANKS.map((rank) => (
            <li
              className="flex h-full flex-1 flex-col justify-end text-center text-xs"
              key={rank}
            >
              <span>{getDiscount(rank).toFixed(DISCOUNT_DECIMALS)}</span>
              <span
                aria-hidden="true"
                className="mt-1.5 block rounded-t-sm bg-fill-3"
                style={{ height: `${getDiscount(rank) * PERCENT * 0.65}%` }}
              />
              <span className="border-t pt-2 text-muted-foreground">
                #{rank}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div>
        <p className="mb-5 font-medium text-sm">
          Discover recommendation nDCG, indexed
        </p>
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

const RUN_STEPS = [
  { name: "Step 1", offset: "ml-0 w-1/4", state: "Completed" },
  { name: "Step 2", offset: "ml-[25%] w-1/5", state: "Failed" },
  { name: "Step 2", offset: "ml-[45%] w-1/4", state: "Retried" },
  { name: "Step 3", offset: "ml-[70%] w-[30%]", state: "Completed" },
] as const;

export const AgentsScene = () => (
  <Scene
    caption="An example run. Step 2 fails and is retried from the recorded history, so step 1 does not run again."
    title="A workflow on the agent platform"
  >
    <div className="grid gap-6 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-10">
      <div>
        <p className="text-muted-foreground text-xs">Runs start</p>
        <ul className="mt-3 grid grid-cols-2 gap-2 text-sm md:grid-cols-1">
          <li className="rounded-lg border bg-background px-3 py-2.5">
            On a schedule
          </li>
          <li className="rounded-lg border bg-background px-3 py-2.5">
            Autonomously
          </li>
        </ul>
      </div>
      <Panel title="Temporal workflow history">
        <ol className="divide-y">
          {RUN_STEPS.map((step) => (
            <li
              className="grid grid-cols-[3.5rem_minmax(0,1fr)_6rem] items-center gap-3 px-3 py-3 text-xs"
              key={`${step.name}-${step.state}`}
            >
              <span>{step.name}</span>
              <span aria-hidden="true" className="block">
                <span
                  className={cn(
                    "block h-1.5 rounded-full",
                    step.offset,
                    step.state === "Failed" ? "bg-destructive" : "bg-fill-4"
                  )}
                />
              </span>
              <span
                className={cn(
                  "flex items-center justify-end gap-1.5",
                  step.state === "Failed"
                    ? "text-destructive"
                    : "text-muted-foreground"
                )}
              >
                {step.state === "Completed" ? (
                  <Check aria-hidden="true" className="size-3" />
                ) : null}
                {step.state === "Retried" ? (
                  <RotateCw aria-hidden="true" className="size-3" />
                ) : null}
                {step.state}
              </span>
            </li>
          ))}
        </ol>
      </Panel>
    </div>
  </Scene>
);
