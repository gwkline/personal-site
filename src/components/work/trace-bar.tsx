import { cn } from "@/lib/utils";

import { getSpanStatus, TRACE_LENGTH } from "./agent-trace";
import type { TraceSpan } from "./agent-trace";

const PERCENT = 100;

export const toPercent = (tick: number): string =>
  `${(tick / TRACE_LENGTH) * PERCENT}%`;

/** The planned span as an outline, filled in as far as the work got. */
export const TraceBar = ({
  cancelAt,
  className,
  span,
}: {
  cancelAt: number;
  className?: string;
  span: TraceSpan;
}) => {
  const status = getSpanStatus(span, cancelAt);
  const length = span.end - span.start;
  const ran = Math.min(Math.max(cancelAt - span.start, 0), length);
  return (
    <span
      className={cn(
        "absolute inset-y-0 overflow-hidden rounded-sm border border-dashed",
        status === "done" && "border-transparent",
        className
      )}
      style={{ left: toPercent(span.start), width: `${toPercent(length)}` }}
    >
      <span
        className={cn(
          "absolute inset-0 origin-left transition-transform duration-fast ease-out",
          span.kind === "agent" ? "bg-(--tone)/35" : "bg-(--tone)"
        )}
        style={{ transform: `scaleX(${ran / length})` }}
      />
    </span>
  );
};
