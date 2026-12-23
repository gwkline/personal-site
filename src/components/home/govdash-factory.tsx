import { useState } from "react";

import {
  delayed,
  PanelButton,
  PanelHeader,
} from "@/components/home/govdash-panel";
import { cn } from "@/lib/utils";

const TESTS = 12;
const RERUNS = 6;
const SWEEP_MS = 45;
/** Tests that disagree with themselves, and the reruns where they fail. */
const FLAKES: Record<number, readonly number[]> = { 4: [1, 4], 9: [2] };

const CELLS = Array.from({ length: TESTS * RERUNS }, (_, index) => ({
  id: `cell-${index}`,
  rerun: Math.floor(index / TESTS),
  test: index % TESTS,
}));

const STATIONS = [
  { name: "Lint", note: "Oxlint" },
  { name: "Test", note: "Hunt flakes" },
  { name: "Measure", note: "DataTable 2.0" },
  { name: "Ship", note: "And upstream" },
] as const;

const cellTone = (test: number, rerun: number, isHunted: boolean) => {
  const failures = FLAKES[test];
  if (!isHunted) {
    return rerun === 0 ? "bg-info/60" : "bg-fill-2";
  }
  if (!failures) {
    return "bg-info/60";
  }
  return failures.includes(rerun) ? "bg-foreground" : "bg-info/25";
};

/** One passing run hides a flaky test; rerunning the same code exposes it. */
export const SoftwareFactory = () => {
  const [isHunted, setIsHunted] = useState(false);
  return (
    <div className="flex h-full flex-col gap-5">
      <PanelHeader
        action={
          <PanelButton onClick={() => setIsHunted(!isHunted)}>
            {isHunted ? "Reset" : "Hunt flakes"}
          </PanelButton>
        }
      >
        {isHunted
          ? "Same code, different answers. Two flaky tests caught."
          : "One run, all passing. Run it again to be sure."}
      </PanelHeader>
      <div className="grid flex-1 grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
        <p className="flex flex-col justify-between py-1 text-muted-foreground text-xs">
          <span>Run 1</span>
          <span>Run {RERUNS}</span>
        </p>
        <div
          aria-hidden="true"
          className="grid min-h-44 grid-cols-12 gap-1 sm:gap-1.5"
        >
          {CELLS.map(({ id, rerun, test }) => (
            <span
              className={cn(
                "rounded-xs transition-[background-color] duration-base delay-(--delay) motion-reduce:delay-0",
                cellTone(test, rerun, isHunted)
              )}
              key={id}
              style={delayed(isHunted ? (rerun * 3 + test) * SWEEP_MS : 0)}
            />
          ))}
        </div>
        <p className="col-start-2 text-muted-foreground text-xs">
          Each column is one test
        </p>
      </div>
      <ol className="grid grid-cols-4 border-t pt-4">
        {STATIONS.map(({ name, note }) => (
          <li key={name}>
            <span className="block font-medium text-xs sm:text-sm">{name}</span>
            <span className="block text-micro text-muted-foreground sm:text-xs">
              {note}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
};
