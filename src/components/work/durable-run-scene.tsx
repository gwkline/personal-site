import {
  Check,
  Circle,
  Database,
  LoaderCircle,
  RotateCw,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

import { getDurableRun, getStepStatus, RUN_LENGTH } from "./durable-run";
import type { RunSegment, StepStatus } from "./durable-run";
import { Scene } from "./scene";

import "./work-motion.css";

const PERCENT = 100;
const TICK_MS = 190;
const DEFAULT_FAILURE = 1;

const SEGMENT_STYLE: Record<RunSegment["kind"], string> = {
  completed: "inset-y-0 rounded-md bg-(--tone)",
  failed: "inset-y-0 rounded-md bg-destructive",
  waiting: "inset-y-[47%] bg-fill-4",
};

const STATUS: Record<
  StepStatus,
  { Icon: LucideIcon; label: string; style: string }
> = {
  failed: { Icon: X, label: "Failed", style: "font-medium text-destructive" },
  kept: { Icon: Database, label: "Result kept", style: "text-(--tone-ink)" },
  queued: { Icon: Circle, label: "Queued", style: "text-muted-foreground" },
  ran: { Icon: Check, label: "Ran once", style: "text-muted-foreground" },
  retried: { Icon: RotateCw, label: "Retried once", style: "font-medium" },
  retrying: { Icon: RotateCw, label: "Retrying", style: "font-medium" },
  running: { Icon: LoaderCircle, label: "Running", style: "font-medium" },
  waiting: {
    Icon: RotateCw,
    label: "Waiting",
    style: "text-muted-foreground",
  },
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

const Status = ({ status }: { status: StepStatus }) => {
  const { Icon, label, style } = STATUS[status];
  return (
    <p className={cn("flex items-center justify-end gap-1.5 text-sm", style)}>
      <Icon
        aria-hidden="true"
        className={cn(
          "size-3.5",
          (status === "running" || status === "retrying") &&
            "motion-safe:animate-spin"
        )}
      />
      {label}
    </p>
  );
};

const Track = ({
  clock,
  isKept,
  run,
  segments,
}: {
  clock: number;
  isKept: boolean;
  /** Counts replays. The first drawing is finished, so it does not move. */
  run: number;
  segments: RunSegment[];
}) => {
  const isPlaying = clock < RUN_LENGTH;
  return (
    <div
      aria-hidden="true"
      className="relative col-span-2 row-start-2 h-8 rounded-md bg-fill-1 md:col-span-1 md:col-start-2 md:row-start-1"
    >
      {segments
        .filter(({ start }) => clock >= start)
        .map(({ end, kind, start }) => (
          <span
            className={cn(
              "absolute grid origin-left place-items-center transition-shadow duration-base",
              run > 0 && "run-fill",
              SEGMENT_STYLE[kind],
              isKept &&
                isPlaying &&
                "ring-2 ring-(--tone)/40 ring-offset-2 ring-offset-card"
            )}
            key={`${kind}-${run}`}
            style={{
              animationDuration: `${(end - start) * TICK_MS}ms`,
              left: `${(start / RUN_LENGTH) * PERCENT}%`,
              width: `${((end - start) / RUN_LENGTH) * PERCENT}%`,
            }}
          >
            {kind === "completed" && clock >= end ? (
              <Check
                className={cn(
                  "size-4 text-background",
                  run > 0 && "zoom-in-50 fade-in-0 animate-in duration-base"
                )}
              />
            ) : null}
            {kind === "failed" && clock >= end ? (
              <X className="size-4 text-background" />
            ) : null}
          </span>
        ))}
      {isPlaying ? (
        <span
          className="run-playhead absolute -inset-y-2 w-px bg-foreground/50"
          key={run}
          style={{ animationDuration: `${RUN_LENGTH * TICK_MS}ms` }}
        />
      ) : null}
    </div>
  );
};

export const DurableRunScene = () => {
  const [playback, setPlayback] = useState({
    clock: RUN_LENGTH,
    failing: DEFAULT_FAILURE,
    run: 0,
  });
  const { clock, failing, run } = playback;
  const steps = getDurableRun(failing);
  const isPlaying = clock < RUN_LENGTH;

  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    const timer = setInterval(() => {
      setPlayback((current) => ({
        ...current,
        clock: Math.min(current.clock + 1, RUN_LENGTH),
      }));
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [isPlaying, run]);

  const replay = (position: number) => {
    const isStill = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setPlayback((current) => ({
      clock: isStill ? RUN_LENGTH : 0,
      failing: position,
      run: current.run + 1,
    }));
  };

  return (
    <Scene
      caption="Pick a step to fail and replay the run. An example on Temporal, not a recording. Finished steps are in the history, so a retry starts at the step that failed."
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
                "h-8 w-9 rounded-md outline-none transition duration-fast focus-visible:ring-2 focus-visible:ring-ring motion-safe:active:scale-90",
                position === failing
                  ? "bg-[color-mix(in_oklab,var(--tone)_16%,var(--raised))] font-medium text-(--tone-ink) shadow-raised"
                  : "text-muted-foreground hover:bg-fill-1 hover:text-foreground"
              )}
              key={step.name}
              onClick={() => replay(position)}
              type="button"
            >
              {position + 1}
            </button>
          ))}
        </fieldset>
      </div>
      <ol className="mt-8 divide-y border-y">
        {steps.map((step, position) => {
          const status = getStepStatus(steps, position, clock);
          return (
            <li
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-3 py-5 md:grid-cols-[12rem_minmax(0,1fr)_7rem]"
              data-status={status}
              key={step.name}
            >
              <p
                className={cn(
                  "text-sm transition-colors duration-base",
                  status === "queued" && "text-muted-foreground"
                )}
              >
                <span className="mr-3 text-muted-foreground">
                  {position + 1}
                </span>
                {step.name}
              </p>
              <Track
                clock={clock}
                isKept={status === "kept"}
                run={run}
                segments={step.segments}
              />
              <Status status={status} />
            </li>
          );
        })}
      </ol>
      <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-muted-foreground text-xs">
        <span className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="size-2.5 rounded-xs bg-(--tone)"
          />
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
