export interface RunSegment {
  end: number;
  kind: "completed" | "failed" | "waiting";
  start: number;
}

export interface RunStep {
  name: string;
  segments: RunSegment[];
}

const STEPS = [
  { length: 3, name: "Find opportunities" },
  { length: 4, name: "Read each notice" },
  { length: 3, name: "Write the summary" },
] as const;
const FAILED_LENGTH = 2;
const WAIT_LENGTH = 1;

export const RUN_LENGTH =
  FAILED_LENGTH +
  WAIT_LENGTH +
  STEPS.reduce((total, step) => total + step.length, 0);

/** Lays out an example run in which one step fails once and is retried. */
export const getDurableRun = (failingStep: number): RunStep[] => {
  let clock = 0;
  const advance = (length: number, kind: RunSegment["kind"]): RunSegment => {
    const start = clock;
    clock += length;
    return { end: clock, kind, start };
  };
  return STEPS.map((step, position) => ({
    name: step.name,
    segments:
      position === failingStep
        ? [
            advance(FAILED_LENGTH, "failed"),
            advance(WAIT_LENGTH, "waiting"),
            advance(step.length, "completed"),
          ]
        : [advance(step.length, "completed")],
  }));
};

export type StepStatus =
  | "failed"
  | "kept"
  | "queued"
  | "ran"
  | "retried"
  | "retrying"
  | "running"
  | "waiting";

/** What a step is doing at one moment of the run. A step that finished before
 * the failure is "kept" from then on: its result is read, not redone. */
export const getStepStatus = (
  steps: RunStep[],
  position: number,
  clock: number
): StepStatus => {
  const { segments } = steps[position];
  const isRetried = segments.length > 1;
  if (clock < segments[0].start) {
    return "queued";
  }
  const current = segments.find(({ end }) => clock < end);
  if (current?.kind === "completed") {
    return isRetried ? "retrying" : "running";
  }
  if (current) {
    return current.kind === "failed" ? "failed" : "waiting";
  }
  if (isRetried) {
    return "retried";
  }
  const failure = steps
    .slice(position + 1)
    .flatMap((step) => step.segments)
    .find(({ kind }) => kind === "failed");
  return failure && clock >= failure.end ? "kept" : "ran";
};
