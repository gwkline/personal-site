/** The stages one synthetic notice passes through on the GovDash page. Each
 * stage is a step of a single deterministic workflow, named for the page
 * sections it runs beside. */
export interface SpineStage {
  /** The workflow step, written the way a history names it. */
  activity: string;
  detail: string;
  label: string;
  /** Section topics this stage stays active for. */
  topics: readonly string[];
}

export const spineStages: readonly SpineStage[] = [
  {
    activity: "run.start",
    detail: "A durable run opens for the notice. Every step lands in history.",
    label: "Harness",
    topics: ["Harness"],
  },
  {
    activity: "api.read",
    detail: "A customer's own agent reads it through the API and MCP server.",
    label: "Public API",
    topics: ["Public API"],
  },
  {
    activity: "ci.verify",
    detail: "The code handling it shipped from one repository, one pipeline.",
    label: "Delivery",
    topics: ["Delivery"],
  },
  {
    activity: "perf.trim",
    detail: "Work nobody is waiting on stops, all the way down the stack.",
    label: "Performance",
    topics: ["Performance"],
  },
  {
    activity: "discover.rank",
    detail: "Structured, ranked, and sent to the customers it fits.",
    label: "Discover & Ranking",
    topics: ["Discover", "Ranking"],
  },
];

export type FailurePhase = "failed" | "recovered" | "retrying" | "waiting";

export interface SpineFailure {
  phase: FailurePhase;
  stage: number;
}

/** The order a broken stage recovers in. */
export const failurePhases: readonly FailurePhase[] = [
  "failed",
  "waiting",
  "retrying",
  "recovered",
];

export type StageStatus =
  | "done"
  | "failed"
  | "kept"
  | "queued"
  | "retried"
  | "retrying"
  | "running"
  | "waiting";

/** The stage a section runs beside. A section the trace does not name comes
 * after the run has finished. */
export const getReachedStage = (topic: string): number => {
  const stage = spineStages.findIndex((entry) => entry.topics.includes(topic));
  return stage === -1 ? spineStages.length : stage;
};

/**
 * What one stage is doing. Scrolling decides how far the run has come; a
 * broken stage holds everything after it until it has retried. Stages that
 * finished before the break are "kept": read back from history, not redone.
 */
export const getStageStatus = (
  position: number,
  reached: number,
  failure?: SpineFailure
): StageStatus => {
  if (failure && position < failure.stage) {
    return "kept";
  }
  if (failure && position === failure.stage) {
    return failure.phase === "recovered" ? "retried" : failure.phase;
  }
  if (failure && failure.phase !== "recovered") {
    return "queued";
  }
  if (position < reached) {
    return "done";
  }
  return position === reached ? "running" : "queued";
};

export interface HistoryEvent {
  activity?: string;
  id: number;
  note?: string;
  type: string;
}

/** The run's event history, in the order a durable workflow records it. */
export const getHistory = (
  reached: number,
  failure?: SpineFailure
): HistoryEvent[] => {
  const events: HistoryEvent[] = [];
  const record = (type: string, activity?: string, note?: string) => {
    events.push({ activity, id: events.length + 1, note, type });
  };
  record("WorkflowStarted");
  for (const [position, { activity }] of spineStages.entries()) {
    const status = getStageStatus(position, reached, failure);
    if (status === "queued") {
      break;
    }
    if (status === "done" || status === "kept") {
      record("ActivityCompleted", activity);
      continue;
    }
    if (status === "running") {
      record("ActivityStarted", activity);
      continue;
    }
    record("ActivityFailed", activity, "attempt 1");
    if (status !== "failed") {
      record("TimerStarted", activity, "backoff");
    }
    if (status === "retrying") {
      record("ActivityStarted", activity, "attempt 2");
    }
    if (status === "retried") {
      record("ActivityCompleted", activity, "attempt 2");
    }
  }
  const isHeld = failure && failure.phase !== "recovered";
  if (reached >= spineStages.length && !isHeld) {
    record("WorkflowCompleted");
  }
  return events;
};

/** The last `size` events, pulled back so a fault and its retry stay in view. */
export const getHistoryWindow = (
  events: HistoryEvent[],
  size: number
): HistoryEvent[] => {
  const failedAt = events.findIndex((event) => event.type === "ActivityFailed");
  const tail = Math.max(0, events.length - size);
  const start =
    failedAt === -1 ? tail : Math.min(tail, Math.max(0, failedAt - 1));
  return events.slice(start, start + size);
};
