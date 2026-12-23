import { ArrowRight, Check, X } from "lucide-react";
import { useState } from "react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Flow, Panel, Scene } from "./scene";
import { Segmented } from "./segmented";

type JobId = "alert" | "flag" | "flake";

interface DiffLine {
  kind: "add" | "keep" | "remove";
  text: string;
}

interface Job {
  diff: readonly DiffLine[];
  evidence: string;
  evidenceArt: ReactNode;
  file: string;
  fix: string;
  signal: string;
}

const RUNS = Array.from({ length: 24 }, (_, index) => ({
  failed: index === 6 || index === 15 || index === 20,
  index,
}));

const RunGrid = () => (
  <div aria-hidden="true" className="grid w-fit grid-cols-8 gap-1.5">
    {RUNS.map(({ failed, index }) => (
      <span
        className={cn(
          "grid size-5 place-items-center rounded-sm",
          failed
            ? "bg-destructive text-background"
            : "bg-(--tone)/15 text-(--tone-ink)"
        )}
        key={index}
      >
        {failed ? <X className="size-3" /> : <Check className="size-3" />}
      </span>
    ))}
  </div>
);

const LogLines = ({ lines }: { lines: readonly string[] }) => (
  <Panel>
    <ul className="space-y-1.5 p-3 font-mono text-xs">
      {lines.map((line) => (
        <li className="break-words" key={line}>
          {line}
        </li>
      ))}
    </ul>
  </Panel>
);

const JOBS: Record<JobId, Job> = {
  alert: {
    diff: [
      { kind: "keep", text: "const file = await load(id);" },
      { kind: "remove", text: "return file.pages.length;" },
      { kind: "add", text: "return file?.pages.length ?? 0;" },
    ],
    evidence: "Repeats are grouped and traced to the line that threw.",
    evidenceArt: (
      <LogLines
        lines={["TypeError: pages of undefined", "at countPages", "at preview"]}
      />
    ),
    file: "count-pages.ts",
    fix: "The guard and its test arrive as a change to review.",
    signal: "An error alert fires in production.",
  },
  flag: {
    diff: [
      { kind: "remove", text: 'if (flag("new-table")) {' },
      { kind: "keep", text: "return <DataTable />;" },
      { kind: "remove", text: "}" },
      { kind: "remove", text: "return <OldTable />;" },
    ],
    evidence: "Everyone already gets the same answer.",
    evidenceArt: (
      <LogLines lines={["new-table", "on for everyone", "old path unused"]} />
    ),
    file: "table.tsx",
    fix: "The flag goes, and so does the path behind it.",
    signal: "A feature flag has stopped deciding anything.",
  },
  flake: {
    diff: [
      { kind: "keep", text: "await save.click();" },
      { kind: "remove", text: "await sleep(500);" },
      { kind: "add", text: 'await expect(toast).toHaveText("Saved");' },
    ],
    evidence: "The same commit runs again and again until it slips.",
    evidenceArt: <RunGrid />,
    file: "save.spec.ts",
    fix: "The test waits for the result, not for a guess.",
    signal: "A test fails, then passes with nothing changed.",
  },
};

const JOB_OPTIONS = [
  { label: "Flaky test", value: "flake" },
  { label: "Alert", value: "alert" },
  { label: "Old flag", value: "flag" },
] as const satisfies readonly { label: string; value: JobId }[];

const DIFF: Record<DiffLine["kind"], { mark: string; style: string }> = {
  add: { mark: "+", style: "bg-(--tone)/15 text-foreground" },
  keep: { mark: " ", style: "text-muted-foreground" },
  remove: { mark: "-", style: "bg-destructive/10 text-muted-foreground" },
};

const Diff = ({
  file,
  lines,
}: {
  file: string;
  lines: readonly DiffLine[];
}) => (
  <Panel className="overflow-hidden" title={file}>
    <ol className="py-2 font-mono text-xs leading-relaxed">
      {lines.map(({ kind, text }) => (
        <li
          className={cn(
            "grid grid-cols-[1rem_minmax(0,1fr)] gap-1 px-3 py-0.5",
            DIFF[kind].style
          )}
          key={text}
        >
          <span>{DIFF[kind].mark}</span>
          <span className="break-words">{text}</span>
        </li>
      ))}
    </ol>
  </Panel>
);

const CHANGES = [
  { after: "oxlint", before: "ESLint and Biome", name: "Linting" },
  { after: "Consolidated", before: "Spread out", name: "Repositories" },
  { after: "Only open decisions", before: "Old and new", name: "Flags" },
] as const;

export const FactoryScene = () => {
  const [jobId, setJobId] = useState<JobId>("flake");
  const job = JOBS[jobId];
  return (
    <Scene
      caption="Pick a problem and follow it to a proposed fix. The code is an example."
      title="Maintenance as a pipeline"
    >
      <Segmented
        className="sm:w-fit"
        label="Choose a problem"
        onChange={setJobId}
        options={JOB_OPTIONS}
        value={jobId}
      />
      <div
        className="fade-in-0 mt-8 animate-in duration-base lg:min-h-72"
        key={jobId}
      >
        <Flow
          stages={[
            { detail: job.signal, name: "Signal" },
            {
              art: job.evidenceArt,
              detail: job.evidence,
              name: "Evidence",
            },
            {
              art: <Diff file={job.file} lines={job.diff} />,
              detail: job.fix,
              name: "Fix",
            },
          ]}
        />
      </div>
      <dl className="mt-8 grid gap-x-8 gap-y-5 border-t pt-6 md:grid-cols-3">
        {CHANGES.map(({ after, before, name }) => (
          <div key={name}>
            <dt className="text-muted-foreground text-sm">{name}</dt>
            <dd className="mt-1.5 flex flex-wrap items-center gap-x-2 text-sm">
              <span className="text-muted-foreground">{before}</span>
              <ArrowRight
                aria-label="became"
                className="size-3.5 text-(--tone-ink)"
              />
              <span className="font-medium">{after}</span>
            </dd>
          </div>
        ))}
      </dl>
    </Scene>
  );
};
