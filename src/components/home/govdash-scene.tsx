import { ArrowRight, Check } from "lucide-react";

import { useScenePick } from "@/components/home/use-scene-pick";
import { cn } from "@/lib/utils";

/** An invented listing, so the scene can show real fields end to end. */
const OPPORTUNITY = {
  agency: "Department of the Interior",
  due: "Jan 29",
  naics: "541512",
  setAside: "Small business",
  title: "Water data modernization",
} as const;

const RECORD = [
  { label: "Agency", value: "Interior" },
  { label: "NAICS", value: OPPORTUNITY.naics },
  { label: "Set-aside", value: OPPORTUNITY.setAside },
  { label: "Due", value: OPPORTUNITY.due },
] as const;

const RANKED = [
  { fit: "w-full", title: OPPORTUNITY.title },
  { fit: "w-3/5", title: "Cloud hosting renewal" },
  { fit: "w-2/5", title: "Records digitization" },
  { fit: "w-1/5", title: "Fleet maintenance support" },
] as const;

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

/** Text a marker runs over when its stage is lit: the part worth extracting. */
const Highlighted = ({
  children,
  isActive,
}: StageArtProps & { children: React.ReactNode }) => (
  <span
    className={cn(
      "bg-linear-to-r bg-no-repeat from-info/45 to-info/45 transition-[background-size] duration-slow",
      isActive ? "bg-size-[100%_100%]" : "bg-size-[0%_100%]"
    )}
  >
    {children}
  </span>
);

const SourceSheet = ({ isActive }: StageArtProps) => (
  <div className={cn("rounded-sm px-4 py-3 lg:p-5 lg:pb-7", SHEET)}>
    <p className="hidden items-center justify-between border-background/20 border-b pb-2 text-background/65 text-micro lg:flex">
      Solicitation
      <span>Posted now</span>
    </p>
    <p className="text-pretty font-semibold text-sm lg:mt-4 lg:text-lg lg:leading-snug">
      <Highlighted isActive={isActive}>{OPPORTUNITY.title}</Highlighted>
    </p>
    <p className="mt-0.5 text-background/70 text-xs lg:mt-1.5">
      <Highlighted isActive={isActive}>{OPPORTUNITY.agency}</Highlighted>
    </p>
    <p className="mt-4 hidden border-background/20 border-t pt-3 text-background/65 text-micro lg:block">
      The contractor shall migrate field sensor records to a shared cloud
      platform and support it for five years.
    </p>
  </div>
);

const IngestionRecord = ({ isActive }: StageArtProps) => (
  <div className={cn("rounded-lg", MACHINE)}>
    <p className="hidden items-center gap-2 border-b px-4 py-3 font-medium text-xs lg:flex">
      <Mark />
      Opportunity record
    </p>
    <dl className="grid grid-cols-[auto_auto_auto] justify-between gap-x-4 px-4 py-3 text-xs lg:grid-cols-1 lg:justify-normal lg:gap-y-3 lg:py-4">
      {RECORD.map((field, index) => (
        <div
          className="grid gap-0.5 max-lg:first:hidden lg:grid-cols-[4rem_minmax(0,1fr)] lg:gap-2"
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

const RankedList = ({ isActive }: StageArtProps) => (
  <ol className={cn("overflow-hidden rounded-lg", MACHINE)}>
    {RANKED.map((row, index) => (
      <li
        className={cn(
          "grid grid-cols-[minmax(0,1fr)_2.25rem] items-center gap-x-3 gap-y-2 px-4 py-2 text-xs lg:grid-cols-1 lg:py-3",
          index === 0
            ? "bg-fill-2"
            : "border-t text-muted-foreground max-lg:last:hidden"
        )}
        key={row.title}
      >
        <span className="flex items-center gap-2">
          <span className="w-3 tabular-nums">{index + 1}</span>
          <span className="truncate">{row.title}</span>
        </span>
        <span className="h-1 rounded-full bg-fill-2 lg:ml-5">
          <span
            className={cn(
              "block h-full origin-left rounded-full",
              row.fit,
              index === 0 ? "bg-info" : "bg-muted-foreground/60",
              isActive &&
                "transition-[scale] duration-slow delay-(--delay) motion-reduce:delay-0 starting:scale-x-0"
            )}
            // Remounting replays the bars each time ranking is lit.
            key={isActive ? "scoring" : "scored"}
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
    Art: SourceSheet,
    detail: "The notice exactly as the agency posted it",
    name: "Source",
    note: "A contract is posted",
    packet: "lg:left-1/4",
  },
  {
    Art: IngestionRecord,
    detail: "Agency, NAICS, set-aside and due date, ready to match",
    name: "Ingestion",
    note: "Read into a record",
    packet: "lg:left-1/2",
  },
  {
    Art: RankedList,
    detail: "Scored against other open contracts, best fit first",
    name: "Ranking",
    note: "Ordered by relevance",
    packet: "lg:left-3/4",
  },
  {
    Art: DeliveredCard,
    detail: "Only the customers it fits hear about it",
    name: "Delivery",
    note: "Sent to the customer",
    packet: "lg:left-7/8",
  },
] as const;

type StageName = (typeof STAGES)[number]["name"];

/** The contract itself. It passes behind each stage and waits on the far side. */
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

/** One contract opportunity on its way from a government source to a customer. */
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
                aria-label={`Follow the contract to ${stage.name}`}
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
          <span className="font-medium text-foreground">Under 5 minutes</span>{" "}
          end to end
        </span>
        <span
          aria-live="polite"
          className={cn(
            "max-lg:order-last max-lg:w-full",
            activeStage && "text-foreground"
          )}
        >
          {activeStage?.detail ?? "Pick a stage to follow the contract"}
        </span>
        <span>Example opportunity</span>
      </figcaption>
    </figure>
  );
};
