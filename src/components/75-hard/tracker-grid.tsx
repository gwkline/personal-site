import { cva } from "class-variance-authority";
import { Camera, Check } from "lucide-react";

import { SectionHeader } from "@/components/ui/section-header";
import type { ChallengeDay } from "@/lib/hard75";
import { formatChallengeDate, REQUIREMENT_COUNT } from "@/lib/hard75";
import { cn } from "@/lib/utils";

const trackerDayVariants = cva(
  "relative min-h-11 overflow-hidden rounded-md border font-mono text-xs tabular-nums transition-colors duration-fast focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-ring enabled:hover:border-foreground motion-reduce:transition-none",
  {
    variants: {
      status: {
        complete: "border-primary/50 bg-primary text-primary-foreground",
        future: "border-border/60 bg-muted/25 text-muted-foreground/50",
        high: "border-chart-4/50 bg-chart-4/40 text-foreground",
        partial: "border-chart-4/30 bg-chart-4/25 text-foreground",
        unlogged: "border-transparent bg-muted text-muted-foreground",
      },
    },
  }
);

const getDayStatus = (day: ChallengeDay) => {
  if (day.isFuture) {
    return "future" as const;
  }
  if (day.isComplete) {
    return "complete" as const;
  }
  if (day.completedCount >= 5) {
    return "high" as const;
  }
  if (day.completedCount >= 1) {
    return "partial" as const;
  }
  return "unlogged" as const;
};

const getStatusLabel = (day: ChallengeDay) => {
  if (day.isFuture) {
    return "Upcoming";
  }
  if (day.isComplete) {
    return "Perfect day";
  }
  if (day.completedCount > 0) {
    return `${day.completedCount} of ${REQUIREMENT_COUNT} complete`;
  }
  return "Not logged";
};

export const TrackerGrid = ({
  days,
  onSelectDay,
  selectedDay,
}: {
  days: ChallengeDay[];
  onSelectDay: (day: ChallengeDay) => void;
  selectedDay?: number;
}) => (
  <section aria-labelledby="grid-title" className="space-y-5">
    <SectionHeader
      action={
        <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-primary" />
            Complete
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-sm bg-chart-4/50" />
            Partial
          </span>
          <span className="flex items-center gap-1.5">
            <span className="size-2 rounded-sm border bg-muted" />
            Unlogged
          </span>
        </div>
      }
      id="grid-title"
      title="Daily log"
    />

    <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10 lg:grid-cols-[repeat(15,minmax(0,1fr))]">
      {days.map((day) => (
        <button
          aria-label={`Day ${day.dayIndex}, ${formatChallengeDate(day.date, {
            day: "numeric",
            month: "long",
          })}: ${getStatusLabel(day)}`}
          className={cn(
            trackerDayVariants({ status: getDayStatus(day) }),
            day.isToday &&
              "ring-2 ring-primary/80 ring-offset-2 ring-offset-background",
            selectedDay === day.dayIndex &&
              "z-10 shadow-raised ring-2 ring-primary"
          )}
          disabled={day.isFuture}
          key={day.dayIndex}
          onClick={() => onSelectDay(day)}
          title={`Day ${day.dayIndex} · ${getStatusLabel(day)}`}
          type="button"
        >
          {day.dayIndex}
          {day.isComplete ? (
            <Check className="absolute right-1 bottom-1 size-2.5" />
          ) : null}
          {day.publicPhotoUrl || day.progressPhotoUrl ? (
            <Camera className="absolute top-1.5 right-1.5 size-2.5 opacity-70" />
          ) : null}
        </button>
      ))}
    </div>
  </section>
);
