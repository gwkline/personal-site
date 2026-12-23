import { Ban, Check, FileText, Minus } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

import {
  DEFAULT_CANCEL,
  getKeptFiles,
  getSpanStatus,
  getTraceSummary,
  TRACE_LENGTH,
  traceSpans,
} from "./agent-trace";
import type { SpanStatus, TraceSpan } from "./agent-trace";
import { Scene } from "./scene";
import { toPercent, TraceBar } from "./trace-bar";

const STATUS: Record<SpanStatus, { Icon: LucideIcon; style: string }> = {
  done: { Icon: Check, style: "text-muted-foreground" },
  interrupted: { Icon: Ban, style: "font-medium text-(--tone-ink)" },
  skipped: { Icon: Minus, style: "text-muted-foreground" },
};

const getStatusLabel = (span: TraceSpan, status: SpanStatus): string => {
  if (status === "interrupted") {
    return span.cleanup;
  }
  return status === "done" ? "Finished" : "Never started";
};

const SpanRow = ({ cancelAt, span }: { cancelAt: number; span: TraceSpan }) => {
  const status = getSpanStatus(span, cancelAt);
  const { Icon, style } = STATUS[status];
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-y-2 py-3 md:grid-cols-[9rem_minmax(0,1fr)_10rem]">
      <span
        className={cn(
          "font-mono text-xs",
          span.kind !== "agent" && "pl-3",
          status === "skipped" && "text-muted-foreground"
        )}
      >
        {span.name}
      </span>
      <span
        aria-hidden="true"
        className="relative col-span-2 row-start-2 h-5 md:col-span-1 md:col-start-2 md:row-start-1"
      >
        <TraceBar cancelAt={cancelAt} span={span} />
      </span>
      <span
        className={cn(
          "flex items-center justify-end gap-1.5 text-xs md:col-start-3",
          style
        )}
      >
        <Icon aria-hidden="true" className="size-3.5" />
        {getStatusLabel(span, status)}
      </span>
    </li>
  );
};

export const AgentTraceScene = () => {
  const [cancelAt, setCancelAt] = useState(DEFAULT_CANCEL);
  const files = getKeptFiles(cancelAt);
  const isCancelled = cancelAt < TRACE_LENGTH;
  return (
    <Scene
      caption="Drag across the trace to choose when someone presses stop. An example request, not a recording."
      title="One cancellation, every layer"
    >
      <p
        aria-live="polite"
        className="min-h-14 text-balance font-medium text-lg"
      >
        {getTraceSummary(cancelAt)}
      </p>
      <div className="relative mt-6 pt-9">
        <ol className="divide-y border-y">
          {traceSpans.map((span) => (
            <SpanRow cancelAt={cancelAt} key={span.name} span={span} />
          ))}
        </ol>
        <div className="absolute inset-y-0 right-0 left-0 md:right-40 md:left-36">
          <input
            aria-label="When the request is cancelled"
            aria-valuetext={
              isCancelled
                ? `Cancelled at step ${cancelAt} of ${TRACE_LENGTH}`
                : "Not cancelled"
            }
            className="peer absolute inset-y-0 -left-2 z-10 h-full w-[calc(100%+1rem)] cursor-ew-resize touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:size-4 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none"
            max={TRACE_LENGTH}
            min={0}
            onChange={(event) =>
              setCancelAt(Math.max(event.target.valueAsNumber, 1))
            }
            type="range"
            value={cancelAt}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-px bg-foreground/70 transition-[left] duration-fast ease-out *:ring-ring peer-focus-visible:*:ring-2"
            style={{ left: toPercent(cancelAt) }}
          >
            <span
              className={cn(
                "absolute top-0 whitespace-nowrap rounded-md bg-foreground px-2 py-1 font-medium text-background text-xs",
                cancelAt > TRACE_LENGTH / 2 ? "right-0" : "left-0"
              )}
            >
              {isCancelled ? "Cancel" : "Finished"}
            </span>
          </span>
        </div>
      </div>
      <div className="mt-5 flex min-h-8 flex-wrap items-center gap-2 text-sm">
        <p className="mr-1 text-muted-foreground">Still in the sandbox</p>
        {files.length === 0 ? <p>Nothing written yet</p> : null}
        {files.map((file) => (
          <span
            className="zoom-in-95 fade-in-0 flex animate-in items-center gap-1.5 rounded-md border bg-raised px-2 py-1 font-mono text-xs duration-base"
            key={file}
          >
            <FileText
              aria-hidden="true"
              className="size-3.5 text-(--tone-ink)"
            />
            {file}
          </span>
        ))}
      </div>
    </Scene>
  );
};
