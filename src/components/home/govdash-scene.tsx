import { useState } from "react";

import { AgentRun } from "@/components/home/govdash-agent-run";
import { ApiGate } from "@/components/home/govdash-api-gate";
import { SoftwareFactory } from "@/components/home/govdash-factory";
import { cn } from "@/lib/utils";

const SYSTEMS = [
  {
    Panel: AgentRun,
    name: "Agent harness",
    note: "Dash Agents on an Effect runtime",
    topics: "Effect LLM and database runtime, persistent sandboxes",
  },
  {
    Panel: ApiGate,
    name: "Public API and MCP",
    note: "One set of tools behind OAuth",
    topics: "The same permissions for people, apps and agents",
  },
  {
    Panel: SoftwareFactory,
    name: "Software factory",
    note: "CI/CD and performance",
    topics:
      "Oxlint migration, DataTable 2.0, faster type checking in ts-pattern",
  },
] as const;

/** Three systems from Gavin's 2026 at GovDash, each one small enough to run. */
export const GovDashScene = () => {
  const [open, setOpen] = useState(0);
  const system = SYSTEMS[open] ?? SYSTEMS[0];

  return (
    <figure className="dark relative isolate border-t bg-sunken text-foreground">
      <div className="grid lg:grid-cols-[17rem_minmax(0,1fr)]">
        <ul className="grid border-b max-lg:grid-cols-3 lg:content-start lg:border-r lg:border-b-0">
          {SYSTEMS.map((item, index) => (
            <li
              className="max-lg:border-l max-lg:first:border-l-0 lg:border-b"
              key={item.name}
            >
              <button
                aria-pressed={index === open}
                className={cn(
                  "relative size-full cursor-pointer px-3 py-3 text-left outline-ring -outline-offset-2 transition-colors duration-base focus-visible:outline-2 sm:px-5 lg:px-7 lg:py-6",
                  index === open
                    ? "bg-info/12 text-foreground"
                    : "text-muted-foreground hover:bg-fill-1 hover:text-foreground"
                )}
                onClick={() => setOpen(index)}
                type="button"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute bg-info transition-[scale] duration-base max-lg:inset-x-0 max-lg:bottom-0 max-lg:h-0.5 lg:inset-y-0 lg:left-0 lg:w-0.5",
                    index !== open && "max-lg:scale-x-0 lg:scale-y-0"
                  )}
                />
                <span className="block font-medium text-xs sm:text-sm lg:text-base">
                  {item.name}
                </span>
                <span className="mt-1 hidden text-muted-foreground text-xs lg:block">
                  {item.note}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <div className="min-h-104 p-5 sm:p-7 lg:h-104">
          <system.Panel />
        </div>
      </div>
      <figcaption className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-t px-5 py-4 text-muted-foreground text-xs lg:px-7">
        <span>{system.topics}</span>
        <span>Illustrated with example data</span>
      </figcaption>
    </figure>
  );
};
