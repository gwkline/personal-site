import { Check, RotateCw } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

import { getDurableRun, RUN_LENGTH } from "./durable-run";
import type { RunSegment } from "./durable-run";
import { Scene } from "./scene";

const PERCENT = 100;
const TICK_MS = 110;
const DEFAULT_FAILURE = 1;

const SEGMENT_STYLE: Record<RunSegment["kind"], string> = {
  completed: "bg-success",
  failed: "bg-destructive",
  waiting: "bg-fill-3",
};

const getSummary = (failing: number): string => {
  if (failing === 0) {
    return "Step 1 runs again, and the rest follow once it finishes.";
  }
  const kept =
    failing === 1
      ? "Step 1 keeps its result"
      : "Steps 1 and 2 keep their results";
  return `${kept}. Only step ${failing + 1} runs again.`;
};

export const DurableRunScene = () => {
  const [failing, setFailing] = useState(DEFAULT_FAILURE);
  const steps = getDurableRun(failing);
  return (
    <Scene
      caption="An example run on Temporal, not a recording. Finished steps are in the history, so a retry starts at the step that failed."
      title="A workflow on the agent platform"
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <p aria-live="polite" className="text-balance font-medium text-lg">
          {getSummary(failing)}
        </p>
        <fieldset className="flex shrink-0 items-center gap-1 self-start rounded-lg border bg-sunken p-1 text-sm">
          <legend className="sr-only">Choose which step fails</legend>
          <span aria-hidden="true" className="px-2.5 text-muted-foreground">
            Fail step
          </span>
          {steps.map((step, position) => (
            <button
              aria-label={`Fail step ${position + 1}`}
              aria-pressed={position === failing}
              className={cn(
                "h-8 w-9 rounded-md outline-none transition-colors duration-fast focus-visible:ring-2 focus-visible:ring-ring",
                position === failing
                  ? "bg-raised font-medium shadow-raised"
                  : "text-muted-foreground hover:bg-fill-1 hover:text-foreground"
              )}
              key={step.name}
              onClick={() => setFailing(position)}
              type="button"
            >
              {position + 1}
            </button>
          ))}
        </fieldset>
      </div>
      <ol className="mt-8 divide-y border-y">
        {steps.map((step, position) => {
          const isRetried = position === failing;
          return (
            <li
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 py-5 md:grid-cols-[12rem_minmax(0,1fr)_7rem]"
              key={`${step.name}-${failing}`}
            >
              <p className="text-sm">
                <span className="mr-3 text-muted-foreground">
                  {position + 1}
                </span>
                {step.name}
              </p>
              <div
                aria-hidden="true"
                className="relative col-span-2 row-start-2 h-8 rounded-md bg-fill-1 md:col-span-1 md:col-start-2 md:row-start-1"
              >
                {step.segments.map(({ end, kind, start }) => (
                  <span
                    className={cn(
                      "absolute origin-left scale-x-100 transition-transform duration-slow ease-out starting:scale-x-0",
                      kind === "waiting"
                        ? "inset-y-[47%]"
                        : "inset-y-0 rounded-md",
                      SEGMENT_STYLE[kind]
                    )}
                    key={kind}
                    style={{
                      left: `${(start / RUN_LENGTH) * PERCENT}%`,
                      transitionDelay: `${start * TICK_MS}ms`,
                      width: `${((end - start) / RUN_LENGTH) * PERCENT}%`,
                    }}
                  />
                ))}
              </div>
              <p
                className={cn(
                  "flex items-center justify-end gap-1.5 text-sm",
                  isRetried ? "font-medium" : "text-muted-foreground"
                )}
              >
                {isRetried ? (
                  <RotateCw aria-hidden="true" className="size-3.5" />
                ) : (
                  <Check aria-hidden="true" className="size-3.5" />
                )}
                {isRetried ? "Retried once" : "Ran once"}
              </p>
            </li>
          );
        })}
      </ol>
      <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground text-xs">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="size-2.5 rounded-xs bg-success" />
          Completed
        </span>
        <span className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-xs bg-destructive"
          />
          Failed
        </span>
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-0.5 w-2.5 bg-fill-4" />
          Waiting to retry
        </span>
      </p>
    </Scene>
  );
};
