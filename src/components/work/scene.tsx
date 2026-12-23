import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** A labeled figure: the drawing, then one sentence on how to read it. */
export const Scene = ({
  caption,
  children,
  isFlush = false,
  title,
}: {
  caption: ReactNode;
  children: ReactNode;
  /** Lets the drawing run to the edge of the figure. */
  isFlush?: boolean;
  title: string;
}) => (
  <figure className="overflow-hidden rounded-xl border bg-card">
    <div className={cn(!isFlush && "p-5 sm:p-8 lg:p-10")}>{children}</div>
    <figcaption className="border-t px-5 py-4 text-muted-foreground text-sm leading-relaxed sm:px-8 lg:px-10">
      <span className="font-medium text-foreground">{title}.</span> {caption}
    </figcaption>
  </figure>
);

export interface FlowStage {
  art?: ReactNode;
  detail: ReactNode;
  name: string;
}

const FLOW_COLUMNS: Record<number, string> = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
};

/** Stages joined by one line: across on wide screens, down on phones. */
export const Flow = ({ stages }: { stages: FlowStage[] }) => (
  <ol className={cn("grid", FLOW_COLUMNS[stages.length])}>
    {stages.map((stage, position) => {
      const isLast = position === stages.length - 1;
      return (
        <li
          className={cn(
            "relative pl-7 md:pt-7 md:pl-0",
            isLast ? "" : "pb-8 md:pr-6 md:pb-0"
          )}
          key={stage.name}
        >
          {isLast ? null : (
            <span
              aria-hidden="true"
              className="absolute top-2 bottom-0 left-1 w-px bg-fill-3 md:top-1 md:right-0 md:bottom-auto md:left-0 md:h-px md:w-auto"
            />
          )}
          <span
            aria-hidden="true"
            className="absolute top-1.5 left-0 size-2.25 rounded-full border border-(--tone) bg-card md:top-0"
          />
          <p className="font-medium text-sm">{stage.name}</p>
          <p className="mt-1 text-muted-foreground text-sm leading-relaxed">
            {stage.detail}
          </p>
          {stage.art ? <div className="mt-4">{stage.art}</div> : null}
        </li>
      );
    })}
  </ol>
);

export interface Bar {
  accent?: boolean;
  label: string;
  /** Share of the full track, 0 to 1. */
  share: number;
  value: string;
}

const PERCENT = 100;

/** Horizontal bars drawn to scale against one shared track. */
export const Bars = ({ bars }: { bars: Bar[] }) => (
  <dl className="space-y-5">
    {bars.map((bar) => (
      <div key={bar.label}>
        <div className="flex items-baseline justify-between gap-4 text-sm">
          <dt className="text-muted-foreground">{bar.label}</dt>
          <dd
            className={cn(
              "shrink-0 font-medium",
              bar.accent && "text-(--tone-ink)"
            )}
          >
            {bar.value}
          </dd>
        </div>
        <div aria-hidden="true" className="mt-2 h-2 rounded-full bg-fill-1">
          <div
            className={cn(
              "h-full rounded-full",
              bar.accent ? "bg-(--tone)" : "bg-fill-4"
            )}
            style={{ width: `${bar.share * PERCENT}%` }}
          />
        </div>
      </div>
    ))}
  </dl>
);

/** A small framed surface inside a scene. */
export const Panel = ({
  children,
  className,
  title,
}: {
  children: ReactNode;
  className?: string;
  title?: string;
}) => (
  <div className={cn("rounded-lg border bg-background", className)}>
    {title ? (
      <p className="border-b px-3 py-2 text-muted-foreground text-xs">
        {title}
      </p>
    ) : null}
    {children}
  </div>
);
