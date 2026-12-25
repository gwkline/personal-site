import { useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";

import { Dither } from "@/components/ui/dither";
import { cn } from "@/lib/utils";

import { getSectionTopic } from "./case-sections";
import type { CaseSection } from "./case-sections";
import { exampleOpportunity } from "./example-opportunity";
import {
  failurePhases,
  getHistory,
  getHistoryWindow,
  getReachedStage,
  getStageStatus,
  spineStages,
} from "./workflow-spine";
import type { SpineFailure, StageStatus } from "./workflow-spine";

const TSC_CHECK_BEFORE_SECONDS = 0.266;
const TSC_CHECK_AFTER_SECONDS = 0.058;
const TS_PATTERN_RELEASE = "5.9.1";
const TYPESCRIPT_PULL = "https://github.com/microsoft/TypeScript/pull/64722";

const PHASE_MS = 900;
/** How far down the viewport a section must come before the run reaches it. */
const READING_LINE = 0.4;
const HISTORY_TAIL = 7;
const BAR_HISTORY_TAIL = 4;

const STATUS_WORD: Record<StageStatus, string> = {
  done: "completed",
  failed: "failed",
  kept: "kept from history",
  queued: "queued",
  retried: "completed, attempt 2",
  retrying: "retrying",
  running: "running",
  waiting: "backing off",
};

/** The phone bar has room for one short word beside the stage and the control. */
const BAR_WORD: Record<StageStatus, string> = {
  ...STATUS_WORD,
  retried: "recovered",
};

const BREAK_CHIP =
  "shrink-0 rounded-xs border border-destructive/50 px-1.5 py-0.5 font-mono font-normal text-destructive text-xs transition-[opacity,background-color] duration-fast";

/** The stage the run is on, where the break control sits. */
const getFocusStage = (progress: number): number =>
  Math.min(progress, spineStages.length - 1);

const isRecovering = (failure?: SpineFailure): boolean =>
  failure !== undefined && failure.phase !== "recovered";

const isSettled = (status: StageStatus): boolean =>
  status === "done" || status === "kept" || status === "retried";

/** Which section the reader is in, by the last heading above the reading line. */
const useReachedStage = (topics: string[]) => {
  const ref = useRef<HTMLDivElement>(null);
  const [reached, setReached] = useState(0);
  const key = topics.join("|");

  useEffect(() => {
    const scroller = document.querySelector("#app-scroll-container");
    const root = ref.current;
    if (!(scroller && root)) {
      return;
    }
    let frame = 0;
    const measure = () => {
      frame = 0;
      const line = window.innerHeight * READING_LINE;
      let next = 0;
      for (const section of root.querySelectorAll<HTMLElement>(
        "[data-topic]"
      )) {
        if (section.getBoundingClientRect().top <= line) {
          next = getReachedStage(section.dataset.topic ?? "");
        }
      }
      setReached(next);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(measure);
    };
    measure();
    scroller.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [key]);

  return { reached, ref };
};

/** Breaks one stage, then walks it through backoff and a second attempt. */
const useFailure = () => {
  const [failure, setFailure] = useState<SpineFailure>();

  useEffect(() => {
    if (!failure || failure.phase === "recovered") {
      return;
    }
    const next = failurePhases[failurePhases.indexOf(failure.phase) + 1];
    const timer = setTimeout(
      () => setFailure({ phase: next, stage: failure.stage }),
      PHASE_MS
    );
    return () => clearTimeout(timer);
  }, [failure]);

  const breakStage = (stage: number) => {
    const isStill = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    setFailure({ phase: isStill ? "recovered" : "failed", stage });
  };
  return { breakStage, clear: () => setFailure(undefined), failure };
};

const Marker = ({ status }: { status: StageStatus }) => (
  <span
    aria-hidden="true"
    className={cn(
      "relative isolate block size-3.5 shrink-0 overflow-hidden rounded-xs border border-(--tone) transition-colors duration-base",
      status === "queued" && "border-border",
      (status === "failed" || status === "waiting") && "border-destructive",
      status === "failed" && "bg-destructive",
      (status === "running" || status === "retrying") && "bg-(--tone)",
      status === "retried" && "bg-(--tone)"
    )}
  >
    {status === "done" || status === "kept" || status === "waiting" ? (
      <Dither
        block={2}
        className={cn(
          "z-0 opacity-100",
          status === "waiting" ? "bg-destructive" : "bg-(--tone)"
        )}
        from="left"
        reach={status === "kept" ? 60 : 100}
        shape="linear"
      />
    ) : null}
  </span>
);

const History = ({ events }: { events: ReturnType<typeof getHistory> }) => (
  <ol aria-live="polite" className="mt-2 space-y-1">
    {events.map((event) => (
      <li
        className={cn(
          "flex gap-3",
          event.type === "ActivityFailed" && "text-destructive"
        )}
        key={event.id}
      >
        <span className="text-muted-foreground tabular-nums">
          {String(event.id).padStart(2, "0")}
        </span>
        <span className="min-w-0 flex-1 truncate">
          {event.type}
          {event.activity ? (
            <span className="text-muted-foreground"> {event.activity}</span>
          ) : null}
        </span>
        {event.note ? (
          <span className="text-muted-foreground">{event.note}</span>
        ) : null}
      </li>
    ))}
  </ol>
);

const Rail = ({
  breakStage,
  clear,
  failure,
  progress,
}: {
  breakStage: (stage: number) => void;
  clear: () => void;
  failure?: SpineFailure;
  progress: number;
}) => {
  const history = getHistory(progress, failure);
  const focus = getFocusStage(progress);
  const canBreak = !isRecovering(failure);
  return (
    <div className="font-mono text-xs">
      <p className="flex items-baseline justify-between gap-3">
        <span className="font-semibold text-(--tone-ink) text-3xl">
          {exampleOpportunity.notice}
        </span>
        <span className="text-muted-foreground">synthetic notice</span>
      </p>
      <p className="mt-1.5 font-sans text-sm">{exampleOpportunity.title}</p>
      <p className="mt-1 text-muted-foreground leading-relaxed">
        {exampleOpportunity.agency} · NAICS {exampleOpportunity.naics} ·{" "}
        {exampleOpportunity.setAside} · due in {exampleOpportunity.due}
      </p>

      <ol className="mt-5">
        {spineStages.map((stage, position) => {
          const status = getStageStatus(position, progress, failure);
          const isLast = position === spineStages.length - 1;
          return (
            <li className="relative" key={stage.activity}>
              {isLast ? null : (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-5 bottom-0 left-1.5 w-px -translate-x-1/2 bg-border transition-colors duration-base",
                    isSettled(status) && "bg-(--tone)"
                  )}
                />
              )}
              <button
                aria-label={`Break the ${stage.label} stage and replay recovery`}
                className="group/stage flex w-full cursor-pointer gap-3 pb-5 text-left outline-none"
                onClick={() => breakStage(position)}
                type="button"
              >
                <span className="pt-0.5">
                  <Marker status={status} />
                </span>
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      "flex items-baseline justify-between gap-3 font-sans font-medium text-sm transition-colors duration-base group-hover/stage:text-(--tone-ink) group-focus-visible/stage:underline",
                      status === "queued" && "text-muted-foreground"
                    )}
                  >
                    {stage.label}
                    <span className="font-mono font-normal text-muted-foreground text-xs">
                      {stage.activity}
                    </span>
                  </span>
                  <span className="mt-0.5 flex items-center justify-between gap-3">
                    <span
                      className={cn(
                        "text-muted-foreground",
                        (status === "failed" || status === "waiting") &&
                          "text-destructive",
                        (status === "running" ||
                          status === "retrying" ||
                          status === "retried" ||
                          status === "kept") &&
                          "text-(--tone-ink)"
                      )}
                    >
                      {STATUS_WORD[status]}
                    </span>
                    {canBreak ? (
                      <span
                        aria-hidden="true"
                        className={cn(
                          BREAK_CHIP,
                          "group-hover/stage:bg-destructive/10 group-focus-visible/stage:bg-destructive/10",
                          position !== focus &&
                            "opacity-0 group-hover/stage:opacity-100 group-focus-visible/stage:opacity-100"
                        )}
                      >
                        Break step
                      </span>
                    ) : null}
                  </span>
                  {status === "running" ? (
                    <span className="mt-1.5 block font-sans text-muted-foreground text-sm leading-snug">
                      {stage.detail}
                    </span>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <p className="flex items-baseline justify-between gap-3 border-t pt-3 text-muted-foreground">
        History
        {failure ? (
          <button
            className="cursor-pointer text-foreground underline underline-offset-4"
            onClick={clear}
            type="button"
          >
            Clear fault
          </button>
        ) : (
          <span>Break any step to replay it</span>
        )}
      </p>
      <History events={getHistoryWindow(history, HISTORY_TAIL)} />
    </div>
  );
};

/** The same trace for a phone: one pinned line, a segment per stage. */
const Bar = ({
  breakStage,
  clear,
  failure,
  progress,
}: {
  breakStage: (stage: number) => void;
  clear: () => void;
  failure?: SpineFailure;
  progress: number;
}) => {
  const focus = getFocusStage(
    failure && isRecovering(failure) ? failure.stage : progress
  );
  const status = getStageStatus(focus, progress, failure);
  const canBreak = !isRecovering(failure);
  return (
    <div className="font-mono text-xs">
      <div className="flex min-h-6 items-center justify-between gap-3">
        <p className="flex min-w-0 gap-1.5 whitespace-nowrap">
          <span className="font-semibold text-(--tone-ink)">
            {exampleOpportunity.notice}
          </span>
          <span className="min-w-0 truncate">{spineStages[focus].label}</span>
          <span
            className={cn(
              "text-muted-foreground",
              (status === "failed" || status === "waiting") &&
                "text-destructive"
            )}
          >
            {progress >= spineStages.length && !failure
              ? "run completed"
              : BAR_WORD[status]}
          </span>
        </p>
        {/* Stays mounted through recovery so a keyboard reader keeps focus. */}
        <button
          aria-disabled={canBreak ? undefined : true}
          aria-label={`Break step: ${spineStages[focus].label}`}
          className={cn(
            BREAK_CHIP,
            canBreak
              ? "cursor-pointer active:bg-destructive/10"
              : "cursor-default opacity-40"
          )}
          onClick={canBreak ? () => breakStage(focus) : undefined}
          type="button"
        >
          Break step
        </button>
      </div>
      <div className="mt-1 flex gap-1">
        {spineStages.map((stage, position) => {
          const stageStatus = getStageStatus(position, progress, failure);
          return (
            <button
              aria-label={`Break the ${stage.label} stage and replay recovery`}
              className="flex h-7 flex-1 cursor-pointer items-center"
              key={stage.activity}
              onClick={() => breakStage(position)}
              type="button"
            >
              <span
                className={cn(
                  "relative isolate block h-1.5 w-full overflow-hidden bg-fill-2 transition-colors duration-base",
                  (stageStatus === "running" ||
                    stageStatus === "retrying" ||
                    stageStatus === "retried" ||
                    stageStatus === "done") &&
                    "bg-(--tone)",
                  stageStatus === "failed" && "bg-destructive"
                )}
              >
                {stageStatus === "kept" || stageStatus === "waiting" ? (
                  <Dither
                    block={2}
                    className={cn(
                      "z-0 opacity-100",
                      stageStatus === "waiting"
                        ? "bg-destructive"
                        : "bg-(--tone)"
                    )}
                    from="left"
                    reach={70}
                    shape="linear"
                  />
                ) : null}
              </span>
            </button>
          );
        })}
      </div>
      {failure ? (
        <div className="border-t pt-2 pb-2.5">
          <p className="flex items-baseline justify-between gap-3 text-muted-foreground">
            History
            <button
              className="cursor-pointer text-foreground underline underline-offset-4"
              onClick={clear}
              type="button"
            >
              Clear fault
            </button>
          </p>
          <History
            events={getHistoryWindow(
              getHistory(progress, failure),
              BAR_HISTORY_TAIL
            )}
          />
        </div>
      ) : null}
    </div>
  );
};

const Timing = () => (
  <div className="mt-8 grid gap-x-12 gap-y-8 font-mono sm:grid-cols-[auto_auto] sm:justify-start">
    <div>
      <p className="font-semibold text-3xl sm:text-5xl">
        <span className="text-muted-foreground">
          {TSC_CHECK_BEFORE_SECONDS}s
        </span>
        <span aria-hidden="true" className="text-muted-foreground">
          {" "}
          →{" "}
        </span>
        <span className="sr-only"> down to </span>
        <span className="text-(--tone-ink)">{TSC_CHECK_AFTER_SECONDS}s</span>
      </p>
      <p className="mt-2 text-muted-foreground text-xs leading-relaxed">
        Type-checking a module graph built on export *.{" "}
        <a
          className="text-foreground underline underline-offset-4"
          href={TYPESCRIPT_PULL}
          rel="noopener noreferrer"
          target="_blank"
        >
          microsoft/TypeScript#64722
        </a>
        , open.
      </p>
    </div>
    <div>
      <p className="font-semibold text-3xl sm:text-5xl">{TS_PATTERN_RELEASE}</p>
      <p className="mt-2 text-muted-foreground text-xs leading-relaxed">
        The ts-pattern release my type-checking work shipped in.
      </p>
    </div>
  </div>
);

const extras: Record<string, () => React.ReactNode> = {
  Performance: Timing,
};

/**
 * The GovDash case study: its sections in one column, and beside them one
 * workflow run for one made-up notice. The run advances with the reader,
 * and any stage can be broken to watch it recover from history.
 */
export const GovdashSpine = ({ sections }: { sections: CaseSection[] }) => {
  const topics = sections.map(getSectionTopic);
  const { reached, ref } = useReachedStage(topics);
  const { breakStage, clear, failure } = useFailure();
  const progress = failure ? Math.max(reached, failure.stage) : reached;

  return (
    <div
      className="relative grid gap-x-16 lg:grid-cols-[minmax(0,1fr)_19rem]"
      ref={ref}
    >
      <p className="mb-8 max-w-2xl text-muted-foreground text-sm lg:mb-10">
        <span className="font-mono text-(--tone-ink)">Note</span> · Notice{" "}
        {exampleOpportunity.notice} and the trace that follows it are synthetic.
        Everything written here is real.
      </p>

      {/* Backs the translucent nav so body text never shows above the bar. */}
      <div aria-hidden="true" className="sticky top-0 z-20 -mx-4 h-0 lg:hidden">
        <div className="absolute inset-x-0 top-0 h-16 bg-background" />
      </div>
      <div className="sticky top-16 z-20 -mx-4 mb-10 min-w-0 border-b bg-background px-4 pt-2 lg:hidden">
        <Bar
          breakStage={breakStage}
          clear={clear}
          failure={failure}
          progress={progress}
        />
      </div>

      <div className="space-y-16 sm:space-y-24 lg:col-start-1">
        {sections.map((section) => {
          const topic = getSectionTopic(section);
          const point = section.heading.slice(topic.length + 1).trim();
          const Extra = extras[topic];
          return (
            <section data-topic={topic} key={section.heading}>
              <h2 className="text-balance font-heading font-semibold text-3xl sm:text-4xl">
                {topic}
                {point ? (
                  <span className="mt-1 block font-medium font-sans text-muted-foreground text-xl first-letter:uppercase sm:text-2xl">
                    {point}
                  </span>
                ) : null}
              </h2>
              <div className="prose mt-5 max-w-2xl [&>:first-child]:mt-0! [&>:last-child]:mb-0!">
                <Markdown>{section.body}</Markdown>
              </div>
              {Extra ? <Extra /> : null}
            </section>
          );
        })}
      </div>

      <aside
        aria-label="Workflow trace for the synthetic notice"
        className="hidden lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:block"
      >
        <div className="sticky top-24">
          <Rail
            breakStage={breakStage}
            clear={clear}
            failure={failure}
            progress={progress}
          />
        </div>
      </aside>
    </div>
  );
};
