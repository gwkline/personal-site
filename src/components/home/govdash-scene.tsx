import { ArrowRight, Check } from "lucide-react";

import { useScenePick } from "@/components/home/use-scene-pick";
import { cn } from "@/lib/utils";

const HARNESS_STEPS = [
  { label: "run.start", state: "kept" },
  { label: "sandbox.exec", state: "kept" },
  { label: "tool.call", state: "retried" },
  { label: "run.commit", state: "done" },
] as const;

const API_FIELDS = [
  { label: "Protocol", value: "MCP + REST" },
  { label: "Auth", value: "OAuth 2.1" },
  { label: "Billing", value: "Credit ledger" },
  { label: "Scope", value: "Agent-ready" },
] as const;

const PERF_ROWS = [
  { after: "w-[28%]", before: "w-full", label: "CI/CD", readout: "25m → 7m" },
  {
    after: "w-[30%]",
    before: "w-full",
    label: "P90 API",
    readout: "400ms → 118ms",
  },
  {
    after: "w-[22%]",
    before: "w-full",
    label: "ts-pattern",
    readout: "−82% types",
  },
] as const;

const OPPORTUNITY = {
  agency: "Federal health agency",
  due: "21 days",
  title: "Health records modernization",
} as const;

/** Paper: a light sheet inside the dark stage, in both themes. */
const SHEET = "bg-foreground text-background shadow-dialog";
const MACHINE = "border border-foreground/15 bg-raised shadow-raised";

const Mark = ({ className }: { className?: string }) => (
  <span
    className={cn("size-2 shrink-0 rounded-xs bg-info", className)}
    data-slot="opportunity-mark"
  />
);

const STAGGER_MS = 70;

const staggered = (index: number) =>
  ({ "--delay": `${index * STAGGER_MS}ms` }) as React.CSSProperties;

interface StageArtProps {
  isActive: boolean;
}

const HarnessCard = ({ isActive }: StageArtProps) => (
  <div className={cn("rounded-lg", MACHINE)}>
    <p className="hidden items-center justify-between border-b px-4 py-3 font-medium text-xs lg:flex">
      <span className="flex items-center gap-2">
        <Mark />
        Temporal run
      </span>
      <span className="font-mono text-micro text-muted-foreground">
        durable
      </span>
    </p>
    <ol className="grid gap-2 px-4 py-3 text-xs lg:gap-2.5 lg:py-4">
      {HARNESS_STEPS.map((step, index) => (
        <li
          className="flex items-center justify-between gap-3 font-mono text-micro"
          key={step.label}
        >
          <span className="flex items-center gap-2 text-foreground">
            <span
              className={cn(
                "size-1.5 rounded-full transition-colors duration-base delay-(--delay) motion-reduce:delay-0",
                isActive ? "bg-info" : "bg-muted-foreground/60"
              )}
              style={staggered(isActive ? index : 0)}
            />
            {step.label}
          </span>
          <span
            className={cn(
              "transition-colors duration-base delay-(--delay) motion-reduce:delay-0",
              isActive && step.state === "retried"
                ? "text-info"
                : "text-muted-foreground"
            )}
            style={staggered(isActive ? index : 0)}
          >
            {step.state}
          </span>
        </li>
      ))}
    </ol>
  </div>
);

const PublicApiCard = ({ isActive }: StageArtProps) => (
  <div className={cn("rounded-lg", MACHINE)}>
    <p className="hidden items-center justify-between border-b px-4 py-3 font-medium text-xs lg:flex">
      <span className="flex items-center gap-2">
        <Mark />
        Public API & MCP
      </span>
      <span className="font-mono text-micro text-info">200 OK</span>
    </p>
    <dl className="grid grid-cols-[auto_auto_auto] justify-between gap-x-4 px-4 py-3 text-xs lg:grid-cols-1 lg:justify-normal lg:gap-y-3 lg:py-4">
      {API_FIELDS.map((field, index) => (
        <div
          className="grid gap-0.5 max-lg:last:hidden lg:grid-cols-[4.25rem_minmax(0,1fr)] lg:gap-2"
          key={field.label}
        >
          <dt className="text-muted-foreground">{field.label}</dt>
          <dd
            className={cn(
              "tabular-nums transition-colors duration-base delay-(--delay) motion-reduce:delay-0",
              isActive && "text-info"
            )}
            style={staggered(isActive ? index : 0)}
          >
            {field.value}
          </dd>
        </div>
      ))}
    </dl>
  </div>
);

const DeliveryCard = ({ isActive }: StageArtProps) => (
  <ol className={cn("overflow-hidden rounded-lg", MACHINE)}>
    {PERF_ROWS.map((row, index) => (
      <li
        className={cn(
          "grid gap-2 px-4 py-2.5 text-xs lg:py-3",
          index === 0 ? "bg-fill-2" : "border-t text-muted-foreground"
        )}
        key={row.label}
      >
        <span className="flex items-center justify-between gap-2">
          <span className={cn(index === 0 && "font-medium text-foreground")}>
            {row.label}
          </span>
          <span className="font-mono text-micro tabular-nums">
            {row.readout}
          </span>
        </span>
        <span className="h-1.5 rounded-full bg-fill-2">
          <span
            className={cn(
              "block h-full origin-left rounded-full",
              row.after,
              index === 0 ? "bg-info" : "bg-info/70",
              isActive &&
                "transition-[scale] duration-slow delay-(--delay) motion-reduce:delay-0 starting:scale-x-0"
            )}
            key={isActive ? "measuring" : "measured"}
            style={staggered(index)}
          />
        </span>
      </li>
    ))}
  </ol>
);

const DeliveredCard = ({ isActive }: StageArtProps) => (
  <div className={cn("overflow-hidden rounded-lg", SHEET)}>
    <p className="flex items-center gap-2 bg-info px-4 py-2 font-medium text-info-foreground text-xs">
      <Check
        className={cn(
          "size-3.5",
          isActive &&
            "transition-[scale] duration-slow delay-150 motion-reduce:delay-0 starting:scale-0"
        )}
        key={isActive ? "arriving" : "arrived"}
      />
      New match for you
    </p>
    <div className="px-4 py-3 lg:p-4">
      <p className="text-pretty font-semibold text-sm lg:text-base lg:leading-snug">
        {OPPORTUNITY.title}
      </p>
      <p className="mt-0.5 text-background/70 text-xs lg:mt-1.5">
        {OPPORTUNITY.agency}
      </p>
      <p className="mt-4 hidden items-center justify-between border-background/20 border-t pt-3 text-xs lg:flex">
        <span className="text-background/70">Due {OPPORTUNITY.due}</span>
        <span className="flex items-center gap-1 font-medium">
          Review
          <ArrowRight
            className={cn(
              "size-3 transition-[opacity,translate] duration-base",
              isActive ? "opacity-100" : "-translate-x-1 opacity-0"
            )}
          />
        </span>
      </p>
    </div>
  </div>
);

const STAGES = [
  {
    Art: HarnessCard,
    detail:
      "Durable Temporal workflows and persistent sandboxes for every agent run",
    name: "Harness",
    note: "Durable agent runtime",
    packet: "lg:left-1/4",
  },
  {
    Art: PublicApiCard,
    detail:
      "Public REST API, OAuth MCP server, and credit ledger for external agents",
    name: "Public API",
    note: "OAuth MCP & billing",
    packet: "lg:left-1/2",
  },
  {
    Art: DeliveryCard,
    detail:
      "One monorepo with oxlint (70% faster CI), <120ms P90, and upstream OSS",
    name: "Delivery",
    note: "CI/CD & hot paths",
    packet: "lg:left-3/4",
  },
  {
    Art: DeliveredCard,
    detail:
      "Federal solicitations ingested, ranked (+40% nDCG), and matched in <5m",
    name: "Discover",
    note: "Matched in <5 min",
    packet: "lg:left-7/8",
  },
] as const;

type StageName = (typeof STAGES)[number]["name"];

/** The signal packet traveling across GovDash's platform layers. */
const Packet = ({ className }: { className: string }) => (
  <span
    aria-hidden="true"
    className={cn(
      "absolute bottom-40 -z-10 hidden h-6 w-5 -translate-x-1/2 translate-y-1/2 flex-col justify-center gap-0.75 rounded-xs bg-info px-1 outline-4 outline-info/25 transition-[left] duration-reveal ease-glide lg:flex",
      className
    )}
  >
    <span className="h-px bg-info-foreground" />
    <span className="h-px bg-info-foreground" />
    <span className="h-px w-2/3 bg-info-foreground" />
  </span>
);

/** GovDash's platform architecture from agent harness to Discover. */
export const GovDashScene = () => {
  const { active, pickProps } = useScenePick<StageName>();
  const activeIndex = STAGES.findIndex((stage) => stage.name === active);
  const isIdle = activeIndex === -1;
  const activeStage = STAGES[activeIndex];

  return (
    <figure className="dark relative isolate overflow-hidden border-t bg-sunken text-foreground">
      <ol className="relative grid lg:grid-cols-4">
        {STAGES.map((stage, index) => {
          const isActive = index === activeIndex;
          const isReached = isIdle || index <= activeIndex;
          return (
            <li
              className="relative grid gap-2.5 px-5 py-3 max-lg:pl-11 max-lg:first:pt-5 max-lg:last:pb-5 lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-0 lg:border-l lg:p-0 lg:first:border-l-0"
              key={stage.name}
            >
              <p className="flex items-baseline justify-between gap-3 text-sm lg:block lg:px-7 lg:py-5">
                <span
                  className={cn(
                    "font-medium transition-colors duration-base",
                    isActive && "text-info"
                  )}
                >
                  {stage.name}
                </span>
                <span className="text-muted-foreground text-xs lg:mt-0.5 lg:block">
                  {stage.note}
                </span>
              </p>
              <div className="relative lg:flex lg:h-80 lg:flex-col lg:justify-center lg:border-t lg:px-7">
                <div
                  className={cn(
                    "rounded-lg outline-2 outline-transparent outline-offset-3 transition-[filter,outline-color,translate] duration-base",
                    !isReached && "brightness-50",
                    isActive && "outline-info lg:-translate-y-1"
                  )}
                >
                  <stage.Art isActive={isActive} />
                </div>
              </div>
              <span
                aria-hidden="true"
                className={cn(
                  "absolute -z-10 bg-info transition-opacity duration-slow",
                  "top-0 bottom-0 left-5 w-px lg:top-auto lg:right-0 lg:bottom-40 lg:left-0 lg:h-0.5 lg:w-auto",
                  index === 0 && "top-8 lg:left-1/2",
                  index === STAGES.length - 1 && "bottom-auto h-6 lg:right-1/2",
                  !isReached && "opacity-25"
                )}
              />
              <Mark
                className={cn(
                  "absolute left-4 outline-4 outline-transparent transition-[background-color,outline-color] duration-base lg:hidden",
                  index === 0 ? "top-6.5" : "top-4.5",
                  !isReached && "bg-muted-foreground",
                  isActive && "outline-info/30"
                )}
              />
              <button
                {...pickProps(stage.name)}
                aria-label={`Inspect ${stage.name}`}
                className="absolute inset-0 z-10 cursor-pointer outline-ring -outline-offset-2 focus-visible:outline-2"
                type="button"
              />
            </li>
          );
        })}
        <Packet className={activeStage?.packet ?? "lg:left-1/8"} />
      </ol>
      <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t px-5 py-4 text-muted-foreground text-xs lg:px-7">
        <span>
          <span className="font-medium text-foreground">
            Agent harness to Discover
          </span>{" "}
          platform stack
        </span>
        <span
          aria-live="polite"
          className={cn(
            "max-lg:order-last max-lg:w-full",
            activeStage && "text-foreground"
          )}
        >
          {activeStage?.detail ?? "Pick a stage to inspect the platform"}
        </span>
        <span>Synthetic trace</span>
      </figcaption>
    </figure>
  );
};
