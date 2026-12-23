import { Check } from "lucide-react";
import { useState } from "react";
import type { PointerEvent } from "react";

import { cn } from "@/lib/utils";

import {
  DEFAULT_CANCEL,
  getSpanStatus,
  TRACE_LENGTH,
  traceSpans,
} from "./agent-trace";
import type { TraceSpan } from "./agent-trace";
import { operations } from "./api-ledger";
import { delay, HOVER, Plate } from "./preview-parts";
import { toPercent, TraceBar } from "./trace-bar";

const [operation] = operations;

const getLabel = (span: TraceSpan, cancelAt: number): string => {
  const status = getSpanStatus(span, cancelAt);
  if (status === "interrupted") {
    return "Stopped";
  }
  return status === "done" ? "Done" : "Skipped";
};

/** A cancelled agent request. The pointer moves the moment it stops. */
export const GovDashPreview = () => {
  const [cancelAt, setCancelAt] = useState(DEFAULT_CANCEL);

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") {
      return;
    }
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const tick = Math.round(((event.clientX - left) / width) * TRACE_LENGTH);
    setCancelAt(Math.min(Math.max(tick, 1), TRACE_LENGTH));
  };

  return (
    <div
      className="absolute inset-0"
      onPointerLeave={() => setCancelAt(DEFAULT_CANCEL)}
      onPointerMove={follow}
    >
      <Plate className="scene-rise absolute top-[7%] right-[5%] left-[5%]">
        <p className="flex justify-between border-b px-4 py-2.5 text-xs">
          <span className="font-medium">Agent request</span>
          <span className="text-muted-foreground">
            {cancelAt < TRACE_LENGTH ? "Cancelled" : "Finished"}
          </span>
        </p>
        <div className="relative px-4 py-2 sm:py-3">
          <ol className="space-y-1 sm:space-y-2.5">
            {traceSpans.map((span, position) => (
              <li
                className="grid grid-cols-[5.5rem_minmax(0,1fr)_3.5rem] items-center text-micro max-sm:last:hidden sm:grid-cols-[7rem_minmax(0,1fr)_4.5rem]"
                key={span.name}
              >
                <span className="font-mono">{span.name}</span>
                <span className="relative h-3.5">
                  <span
                    className="scene-grow absolute inset-0 origin-left"
                    style={delay(200 + position * 90)}
                  >
                    <TraceBar cancelAt={cancelAt} span={span} />
                  </span>
                </span>
                <span
                  className={cn(
                    "text-right",
                    getSpanStatus(span, cancelAt) === "interrupted"
                      ? "font-medium text-(--tone-ink)"
                      : "text-muted-foreground"
                  )}
                >
                  {getLabel(span, cancelAt)}
                </span>
              </li>
            ))}
          </ol>
          <div className="absolute inset-y-0 right-18 left-26 sm:right-22 sm:left-32">
            <span
              className="scene-fade absolute inset-y-0 w-px bg-foreground transition-[left] duration-fast ease-out"
              style={{ ...delay(900), left: toPercent(cancelAt) }}
            />
          </div>
        </div>
      </Plate>
      <Plate
        className={cn(
          "scene-rise absolute bottom-[7%] left-[5%] w-[58%] motion-safe:group-hover/stage:-translate-y-1",
          HOVER
        )}
        style={delay(250)}
      >
        <p className="flex justify-between gap-3 border-b px-4 py-2.5 text-xs">
          <span className="font-medium">MCP tool call</span>
          <span className="flex items-center gap-1 text-(--tone-ink)">
            <Check className="size-3.5" />
            <span className="max-sm:hidden">OAuth</span>
          </span>
        </p>
        <p className="truncate px-4 py-3 font-mono text-micro">
          {operation.tool}
          <span className="mt-1.5 block text-muted-foreground max-sm:hidden">
            query: &quot;{operation.args.query}&quot;
          </span>
          <span className="mt-1.5 block text-muted-foreground max-sm:hidden">
            scope: {operation.scope}
          </span>
        </p>
      </Plate>
      <Plate
        className={cn(
          "scene-rise absolute right-[5%] bottom-[7%] w-[28%] motion-safe:group-hover/stage:-translate-y-1",
          HOVER
        )}
        style={delay(350)}
      >
        <p className="border-b px-4 py-2.5 font-medium text-xs">Checks</p>
        <ul className="space-y-1.5 px-4 py-3 text-micro">
          {["oxlint", "types", "tests"].map((name, position) => (
            <li
              className="flex items-center justify-between max-sm:nth-[n+2]:hidden"
              key={name}
            >
              <span className="font-mono">{name}</span>
              <Check
                className="scene-pop size-3 text-(--tone-ink)"
                style={delay(900 + position * 160)}
              />
            </li>
          ))}
        </ul>
      </Plate>
    </div>
  );
};
