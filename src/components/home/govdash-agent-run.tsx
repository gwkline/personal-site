import { useState } from "react";

import {
  delayed,
  PanelButton,
  PanelHeader,
} from "@/components/home/govdash-panel";
import { cn } from "@/lib/utils";

/** Time for the signal to travel one level down the tree. */
const LEVEL_MS = 180;

/** Every fiber in one run, parents first. `bar` is where it sits in time. */
const FIBERS = [
  {
    bar: "ml-0 w-full",
    depth: 0,
    name: "Dash Agent run",
    stopped: "interrupted",
  },
  {
    bar: "ml-[8%] w-[92%]",
    depth: 1,
    name: "Research task",
    stopped: "interrupted",
  },
  {
    bar: "ml-[14%] w-[60%]",
    depth: 2,
    name: "LLM stream",
    stopped: "stream closed",
  },
  {
    bar: "ml-[38%] w-[52%]",
    depth: 2,
    name: "Database query",
    stopped: "cancelled",
  },
  {
    bar: "ml-[24%] w-[76%]",
    depth: 1,
    name: "Drafting task",
    stopped: "interrupted",
  },
  { bar: "ml-[32%] w-[68%]", depth: 2, name: "Sandbox", stopped: "files kept" },
] as const;

const INDENT = ["pl-0", "pl-3 sm:pl-5", "pl-6 sm:pl-10"] as const;

/** Cancelling the run stops everything under it, level by level. */
export const AgentRun = () => {
  const [isCancelled, setIsCancelled] = useState(false);
  return (
    <div className="flex h-full flex-col gap-5">
      <PanelHeader
        action={
          <PanelButton onClick={() => setIsCancelled(!isCancelled)}>
            {isCancelled ? "Resume" : "Cancel run"}
          </PanelButton>
        }
      >
        {isCancelled
          ? "Everything under it stopped. The sandbox kept its files."
          : "An agent is working. Pull the plug on it."}
      </PanelHeader>
      <ol className="grid flex-1 content-between gap-2">
        {FIBERS.map(({ bar, depth, name, stopped }) => {
          const isSandbox = name === "Sandbox";
          return (
            <li
              className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[13rem_minmax(0,1fr)]"
              key={name}
              style={delayed(depth * LEVEL_MS)}
            >
              <span className={cn("text-xs sm:text-sm", INDENT[depth])}>
                {name}
              </span>
              <span className="relative block h-9 rounded-sm bg-fill-1">
                <span className={cn("block h-full", bar)}>
                  <span
                    className={cn(
                      "relative flex h-full items-center overflow-hidden rounded-sm px-2.5 text-xs transition-[width,background-color,color] delay-(--delay) duration-slow motion-reduce:delay-0",
                      isCancelled ? "w-full sm:w-3/5" : "w-full",
                      isCancelled && !isSandbox
                        ? "bg-fill-3 text-muted-foreground"
                        : "bg-info text-info-foreground"
                    )}
                  >
                    <span className="truncate font-medium">
                      {isCancelled ? stopped : "running"}
                    </span>
                    {isCancelled ? null : (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 right-0 w-1.5 animate-pulse bg-info-foreground/70"
                      />
                    )}
                  </span>
                </span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
