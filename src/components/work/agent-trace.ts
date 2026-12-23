export type SpanKind = "agent" | "database" | "model" | "sandbox";

export interface TraceSpan {
  /** What the runtime does to this span when the request is cancelled. */
  cleanup: string;
  end: number;
  kind: SpanKind;
  name: string;
  start: number;
}

export type SpanStatus = "done" | "interrupted" | "skipped";

export const TRACE_LENGTH = 24;
export const DEFAULT_CANCEL = 16;

/** An example request. Times are in ticks, not a recording. */
export const traceSpans: readonly TraceSpan[] = [
  {
    cleanup: "Scope closed",
    end: 24,
    kind: "agent",
    name: "agent.run",
    start: 0,
  },
  {
    cleanup: "Stream closed",
    end: 6,
    kind: "model",
    name: "llm.plan",
    start: 1,
  },
  {
    cleanup: "Query cancelled",
    end: 11,
    kind: "database",
    name: "db.query",
    start: 6,
  },
  {
    cleanup: "Command stopped",
    end: 14,
    kind: "sandbox",
    name: "sandbox.exec",
    start: 7,
  },
  {
    cleanup: "Stream closed",
    end: 20,
    kind: "model",
    name: "llm.draft",
    start: 14,
  },
  {
    cleanup: "Command stopped",
    end: 23,
    kind: "sandbox",
    name: "sandbox.write",
    start: 20,
  },
];

export const getSpanStatus = (
  { end, start }: TraceSpan,
  cancelAt: number
): SpanStatus => {
  if (end <= cancelAt) {
    return "done";
  }
  return start < cancelAt ? "interrupted" : "skipped";
};

/** One sentence on what cancelling at this moment leaves behind. */
export const getTraceSummary = (cancelAt: number): string => {
  if (cancelAt >= TRACE_LENGTH) {
    return "Nobody cancelled, so every step finished.";
  }
  const children = traceSpans.slice(1);
  const stopped = children.filter(
    (span) => getSpanStatus(span, cancelAt) === "interrupted"
  );
  const skipped = children.filter(
    (span) => getSpanStatus(span, cancelAt) === "skipped"
  ).length;
  const names = stopped.map(({ name }) => name).join(" and ");
  const first = names ? `${names} stopped mid-flight` : "Nothing was in flight";
  if (skipped === 0) {
    return `${first}.`;
  }
  return `${first}, and ${skipped} later ${skipped === 1 ? "step" : "steps"} never started.`;
};

const sandboxFiles = [
  { name: "notes.md", writtenAt: 14 },
  { name: "draft.md", writtenAt: 23 },
] as const;

/** Files the sandbox still holds once the request is gone. */
export const getKeptFiles = (cancelAt: number): string[] =>
  sandboxFiles
    .filter(({ writtenAt }) => writtenAt <= cancelAt)
    .map(({ name }) => name);
