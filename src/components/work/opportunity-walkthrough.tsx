import { ArrowUp } from "lucide-react";
import { useId, useState } from "react";
import type { CSSProperties, ComponentType, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { exampleOpportunity, rankedExamples } from "./example-opportunity";
import { Scene } from "./scene";

const PERCENT = 100;

const Sheet = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "overflow-hidden rounded-xl border bg-raised shadow-raised inset-shadow-highlight",
      className
    )}
  >
    {children}
  </div>
);

/** A phrase in the notice that comes back as a field in the record. */
const Fact = ({ children }: { children: ReactNode }) => (
  <span className="box-decoration-clone rounded-xs bg-(--tone)/15 px-1 py-0.5 font-medium text-foreground">
    {children}
  </span>
);

const SourceArt = () => (
  <Sheet className="p-5 sm:p-8">
    <p className="font-mono text-muted-foreground text-xs">
      Notice {exampleOpportunity.notice}
    </p>
    <p className="mt-4 font-medium text-lg sm:text-xl">
      {exampleOpportunity.title}
    </p>
    <p className="mt-4 text-muted-foreground text-sm leading-loose">
      The <Fact>{exampleOpportunity.agency}</Fact> seeks a contractor to migrate
      and support its health records system. This is a{" "}
      <Fact>{exampleOpportunity.setAside}</Fact> set-aside under NAICS{" "}
      <Fact>{exampleOpportunity.naics}</Fact>. Responses are due in{" "}
      <Fact>{exampleOpportunity.due}</Fact>.
    </p>
  </Sheet>
);

const FIELDS = [
  { label: "Agency", value: exampleOpportunity.agency },
  { label: "Set-aside", value: exampleOpportunity.setAside },
  { label: "NAICS", value: exampleOpportunity.naics },
  { label: "Due in", value: exampleOpportunity.due },
] as const;

const IngestionArt = () => (
  <Sheet>
    <div className="flex items-baseline justify-between gap-4 border-b px-5 py-4 sm:px-6">
      <p className="font-medium text-sm">{exampleOpportunity.title}</p>
      <p className="shrink-0 font-mono text-muted-foreground text-xs">
        {exampleOpportunity.notice}
      </p>
    </div>
    <dl className="divide-y">
      {FIELDS.map(({ label, value }, position) => (
        <div
          className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center px-5 py-3.5 text-sm sm:grid-cols-[9rem_minmax(0,1fr)] sm:px-6 sm:py-4"
          key={label}
        >
          <dt className="text-muted-foreground">{label}</dt>
          <dd
            className="translate-y-0 opacity-100 transition-[opacity,transform] duration-slow ease-out starting:-translate-y-3 starting:opacity-0"
            style={{ transitionDelay: `${position * 90}ms` }}
          >
            <Fact>{value}</Fact>
          </dd>
        </div>
      ))}
    </dl>
  </Sheet>
);

/** Rows start in the order they were posted and slide to their rank. */
const RankingArt = () => (
  <Sheet>
    <ol>
      {rankedExamples.map((row, position) => {
        const rank = position + 1;
        const from: CSSProperties & Record<"--from", string> = {
          "--from": `${(row.posted - rank) * PERCENT}%`,
        };
        return (
          <li
            className={cn(
              "grid h-13 translate-y-0 grid-cols-[1.25rem_minmax(0,1fr)_4rem] items-center gap-3 border-b px-5 text-sm transition-transform duration-reveal ease-in-out last:border-b-0 starting:translate-y-(--from) sm:h-15 sm:grid-cols-[1.25rem_minmax(0,1fr)_8rem] sm:px-6",
              row.tracked
                ? "relative z-10 bg-[color-mix(in_oklab,var(--tone)_14%,var(--raised))] font-medium"
                : "bg-raised text-muted-foreground"
            )}
            key={row.title}
            style={from}
          >
            <span className={cn(row.tracked && "text-(--tone-ink)")}>
              {rank}
            </span>
            <span className="truncate">{row.title}</span>
            <span aria-hidden="true" className="h-1.5 rounded-full bg-fill-2">
              <span
                className={cn(
                  "block h-full rounded-full",
                  row.tracked ? "bg-(--tone)" : "bg-fill-4"
                )}
                style={{ width: `${row.fit * PERCENT}%` }}
              />
            </span>
          </li>
        );
      })}
    </ol>
  </Sheet>
);

const DeliveryArt = () => (
  <Sheet>
    <p className="border-b px-5 py-4 text-muted-foreground text-sm sm:px-6">
      Recommended for your company
    </p>
    <div className="border-(--tone) border-l-2 bg-(--tone)/10 px-5 py-5 sm:px-6 sm:py-6">
      <p className="flex items-center gap-1.5 text-(--tone-ink) text-xs">
        <ArrowUp aria-hidden="true" className="size-3.5" />
        New
      </p>
      <p className="mt-2 font-medium text-lg sm:text-xl">
        {exampleOpportunity.title}
      </p>
      <p className="mt-2 text-muted-foreground text-sm">
        {exampleOpportunity.agency}, due in {exampleOpportunity.due}
      </p>
    </div>
    <ul className="divide-y border-t text-muted-foreground text-sm">
      {rankedExamples.slice(1, 3).map((row) => (
        <li className="px-5 py-3.5 sm:px-6 sm:py-4" key={row.title}>
          {row.title}
        </li>
      ))}
    </ul>
  </Sheet>
);

interface Stop {
  Art: ComponentType;
  detail: string;
  name: string;
  point: string;
}

const STOPS: readonly Stop[] = [
  {
    Art: SourceArt,
    detail: "It starts as a page of prose on a government site.",
    name: "Source",
    point: "A notice is posted",
  },
  {
    Art: IngestionArt,
    detail: "Discover picks the notice up and stores its facts as fields.",
    name: "Ingestion",
    point: "The notice becomes a record",
  },
  {
    Art: RankingArt,
    detail:
      "It was posted last. Models order opportunities by relevance to one customer, so it moves to the top.",
    name: "Ranking",
    point: "The record finds its place",
  },
  {
    Art: DeliveryArt,
    detail: "The customer sees it first, without searching for it.",
    name: "Delivery",
    point: "The right customer sees it",
  },
];

/** One set of stops: a rail over a stage, or an accordion on phones. */
export const OpportunityWalkthrough = () => {
  const [active, setActive] = useState(0);
  const id = useId();
  return (
    <Scene
      caption="Pick a step to follow one made-up notice through the system. A drawing of the path, not a product screenshot."
      isFlush
      title="How Discover works"
    >
      <ol className="md:grid md:grid-cols-4">
        {STOPS.map(({ Art, detail, name, point }, position) => {
          const isActive = position === active;
          const isReached = position <= active;
          const isLast = position === STOPS.length - 1;
          return (
            <li className="relative md:contents" key={name}>
              {isLast ? null : (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute top-8 -bottom-8 left-6.75 z-10 w-px transition-colors duration-slow md:hidden",
                    position < active ? "bg-(--tone)" : "bg-fill-3"
                  )}
                />
              )}
              <button
                aria-controls={`${id}-${name}`}
                aria-expanded={isActive}
                className={cn(
                  "group/stop relative flex w-full items-center gap-4 px-5 py-4.5 text-left text-base outline-none transition-colors duration-base hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset md:row-start-1 md:border-b md:px-8 md:py-6",
                  isActive ? "font-medium" : "text-muted-foreground"
                )}
                onClick={() => setActive(position)}
                type="button"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "relative z-20 size-3.75 shrink-0 rounded-full border-2 transition-colors duration-slow",
                    isReached
                      ? "border-(--tone)"
                      : "border-fill-4 group-hover/stop:border-muted-foreground",
                    isActive ? "bg-(--tone)" : "bg-card"
                  )}
                />
                {name}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-x-0 -bottom-px hidden h-0.5 origin-left bg-(--tone) transition-transform duration-slow ease-out md:block",
                    isReached ? "scale-x-100" : "scale-x-0"
                  )}
                />
              </button>
              <div
                className={cn(
                  "pt-1.5 pr-5 pb-7 pl-13 md:col-span-4 md:row-start-2 md:min-h-112 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:items-center md:gap-12 md:bg-[radial-gradient(70%_90%_at_75%_0%,color-mix(in_oklab,var(--tone)_13%,var(--sunken)),var(--sunken))] md:p-10 lg:gap-16 lg:px-14",
                  isActive ? "md:grid" : "hidden"
                )}
                id={`${id}-${name}`}
              >
                {isActive ? (
                  <>
                    <div className="fade-in-0 animate-in duration-slow">
                      <p className="text-balance font-medium text-xl md:text-3xl">
                        {point}
                      </p>
                      <p className="mt-2 text-muted-foreground text-sm leading-relaxed md:mt-4 md:text-base">
                        {detail}
                      </p>
                    </div>
                    <div className="fade-in-0 mt-5 animate-in duration-slow md:mt-0">
                      <Art />
                    </div>
                  </>
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </Scene>
  );
};
