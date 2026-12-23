import { ArrowUpRight } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";

import { Scene } from "./scene";
import { Segmented } from "./segmented";
import { benchmarks, getCells, getReduction } from "./upstream-perf";

type Version = "after" | "before";

const VERSIONS = [
  { label: "5.9.0", value: "before" },
  { label: "5.9.1", value: "after" },
] as const satisfies readonly { label: string; value: Version }[];

const BENCHMARK_OPTIONS = benchmarks.map(({ label }) => ({
  label,
  value: label,
}));

const UPSTREAM = [
  {
    href: "https://github.com/gvergnaud/ts-pattern/releases/tag/v5.9.1",
    name: "ts-pattern",
    status: "Shipped in 5.9.1",
  },
  {
    href: "https://github.com/microsoft/TypeScript/pulls?q=is%3Apr+author%3Agwkline",
    name: "TypeScript",
    status: "Proposed",
  },
  {
    href: "https://github.com/prisma/orm/pulls?q=is%3Apr+author%3Agwkline",
    name: "Prisma",
    status: "Proposed",
  },
] as const;

export const UpstreamPerfScene = () => {
  const [label, setLabel] = useState(benchmarks[0].label);
  const [version, setVersion] = useState<Version>("after");
  const benchmark =
    benchmarks.find((item) => item.label === label) ?? benchmarks[0];
  const kept = getCells(benchmark.after);
  const isAfter = version === "after";
  const cells = Array.from(
    { length: getCells(benchmark.before) },
    (_, index) => index
  );
  return (
    <Scene
      caption="Each square is 10,000 type instantiations, the work TypeScript does to check one large match. Counts are from the ts-pattern release notes."
      title="The same types, less work"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Segmented
          className="max-sm:text-xs"
          label="Choose a benchmark"
          onChange={setLabel}
          options={BENCHMARK_OPTIONS}
          value={label}
        />
        <Segmented
          label="Choose a ts-pattern version"
          onChange={setVersion}
          options={VERSIONS}
          value={version}
        />
      </div>
      <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <p aria-live="polite">
          <span className="block font-heading font-medium text-4xl tabular-nums sm:text-5xl">
            {benchmark[version].toLocaleString("en-US")}
          </span>
          <span className="mt-2 block text-muted-foreground text-sm">
            type instantiations
          </span>
          <span className="mt-1 block text-(--tone-ink) text-sm">
            {isAfter
              ? `${getReduction(benchmark)}% fewer than 5.9.0`
              : "Before the change"}
          </span>
        </p>
        <div
          aria-hidden="true"
          className="grid min-h-40 grid-cols-[repeat(auto-fill,minmax(0.75rem,1fr))] content-start gap-1 md:min-h-32"
        >
          {cells.map((cell) => (
            <span
              className={cn(
                "aspect-square rounded-xs transition duration-slow ease-out",
                cell < kept && "bg-(--tone)",
                cell >= kept && !isAfter && "bg-(--tone)/45",
                cell >= kept && isAfter && "scale-50 bg-fill-3"
              )}
              key={cell}
            />
          ))}
        </div>
      </div>
      <ul className="mt-8 grid gap-x-8 border-t pt-4 md:grid-cols-3">
        {UPSTREAM.map(({ href, name, status }) => (
          <li key={name}>
            <a
              className="group/pr flex min-h-11 items-center gap-2 text-sm"
              href={href}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span className="font-medium">{name}</span>
              <span className="text-muted-foreground">{status}</span>
              <ArrowUpRight
                aria-hidden="true"
                className="size-3.5 text-muted-foreground transition-colors duration-fast group-hover/pr:text-foreground"
              />
            </a>
          </li>
        ))}
      </ul>
    </Scene>
  );
};
