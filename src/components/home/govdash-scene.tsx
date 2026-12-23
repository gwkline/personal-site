import { Check } from "lucide-react";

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
    className={cn("size-2 shrink-0 rounded-xs bg-primary", className)}
    data-slot="opportunity-mark"
  />
);

const SourceSheet = () => (
  <div className={cn("rounded-sm px-4 py-3 lg:p-5 lg:pb-7", SHEET)}>
    <p className="hidden items-center justify-between border-background/20 border-b pb-2 text-background/65 text-micro lg:flex">
      Solicitation
      <span>Posted now</span>
    </p>
    <p className="text-pretty font-semibold text-sm lg:mt-4 lg:text-lg lg:leading-snug">
      {OPPORTUNITY.title}
    </p>
    <p className="mt-0.5 text-background/70 text-xs lg:mt-1.5">
      {OPPORTUNITY.agency}
    </p>
    <p className="mt-4 hidden border-background/20 border-t pt-3 text-background/65 text-micro lg:block">
      The contractor shall migrate field sensor records to a shared cloud
      platform and support it for five years.
    </p>
  </div>
);

const IngestionRecord = () => (
  <div className={cn("rounded-lg", MACHINE)}>
    <p className="hidden items-center gap-2 border-b px-4 py-3 font-medium text-xs lg:flex">
      <Mark />
      Opportunity record
    </p>
    <dl className="grid grid-cols-[auto_auto_auto] justify-between gap-x-4 px-4 py-3 text-xs lg:grid-cols-1 lg:justify-normal lg:gap-y-3 lg:py-4">
      {RECORD.map((field) => (
        <div
          className="grid gap-0.5 max-lg:first:hidden lg:grid-cols-[4rem_minmax(0,1fr)] lg:gap-2"
          key={field.label}
        >
          <dt className="text-muted-foreground">{field.label}</dt>
          <dd className="tabular-nums">{field.value}</dd>
        </div>
      ))}
    </dl>
  </div>
);

const RankedList = () => (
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
              "block h-full rounded-full",
              row.fit,
              index === 0 ? "bg-primary" : "bg-muted-foreground/60"
            )}
          />
        </span>
      </li>
    ))}
  </ol>
);

const DeliveredCard = () => (
  <div className={cn("overflow-hidden rounded-lg", SHEET)}>
    <p className="flex items-center gap-2 bg-primary px-4 py-2 font-medium text-primary-foreground text-xs">
      <Check className="size-3.5" />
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
        <span className="font-medium">Review</span>
      </p>
    </div>
  </div>
);

const STAGES = [
  { art: <SourceSheet />, name: "Source", note: "A contract is posted" },
  { art: <IngestionRecord />, name: "Ingestion", note: "Read into a record" },
  { art: <RankedList />, name: "Ranking", note: "Ordered by relevance" },
  { art: <DeliveredCard />, name: "Delivery", note: "Sent to the customer" },
] as const;

/** One contract opportunity on its way from a government source to a customer. */
export const GovDashScene = () => (
  <figure className="dark relative isolate overflow-hidden border-t bg-sunken text-foreground">
    <ol className="grid lg:grid-cols-4">
      {STAGES.map((stage, index) => (
        <li
          className="relative grid gap-2.5 px-5 py-3 max-lg:pl-11 max-lg:first:pt-5 max-lg:last:pb-5 lg:grid-rows-[auto_minmax(0,1fr)] lg:gap-0 lg:border-l lg:p-0 lg:first:border-l-0"
          key={stage.name}
        >
          <p className="flex items-baseline justify-between gap-3 text-sm lg:block lg:px-7 lg:py-5">
            <span className="font-medium">{stage.name}</span>
            <span className="text-muted-foreground text-xs lg:mt-0.5 lg:block">
              {stage.note}
            </span>
          </p>
          <div className="relative lg:flex lg:h-80 lg:flex-col lg:justify-center lg:border-t lg:px-7">
            {stage.art}
          </div>
          <span
            aria-hidden="true"
            className={cn(
              "absolute -z-10 bg-primary",
              "top-0 bottom-0 left-5 w-px lg:top-auto lg:right-0 lg:bottom-40 lg:left-0 lg:h-0.5 lg:w-auto",
              index === 0 && "top-8 lg:left-1/2",
              index === STAGES.length - 1 && "bottom-auto h-6 lg:right-1/2"
            )}
          />
          <Mark
            className={cn(
              "absolute left-4 lg:hidden",
              index === 0 ? "top-6.5" : "top-4.5"
            )}
          />
        </li>
      ))}
    </ol>
    <figcaption className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 border-t px-5 py-4 text-muted-foreground text-xs lg:px-7">
      <span>
        <span className="font-medium text-foreground">Under 5 minutes</span> end
        to end
      </span>
      <span>Example opportunity</span>
    </figcaption>
  </figure>
);
