import {
  ArrowLeft,
  ArrowRight,
  Check,
  Circle,
  Flag,
  MapPin,
} from "lucide-react";

import {
  getCourseNote,
  MarathonCourseGraphic,
} from "@/components/75-hard/marathon-course";
import { pageTitleVariants } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import type { ChallengeDay } from "@/lib/hard75";
import {
  formatChallengeDate,
  getChallengeStats,
  REQUIREMENTS,
} from "@/lib/hard75";

const stepButton =
  "transition-[scale,color,background-color,border-color,box-shadow] hover:border-primary/50 hover:text-primary active:inset-shadow-pressed motion-safe:active:scale-90";

const JournalEntry = ({ day }: { day: ChallengeDay }) => {
  const emptyStatus = day.isFuture ? "Upcoming" : "No entry";
  const [, place, description] = getCourseNote(day.dayIndex);
  return (
    <div className="space-y-5">
      <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
        <time dateTime={day.date}>
          {formatChallengeDate(day.date, {
            day: "numeric",
            month: "short",
            weekday: "short",
          })}
        </time>
        <span>·</span>
        {day.updatedAt
          ? `${day.completedCount}/${REQUIREMENTS.length} done`
          : emptyStatus}
        {day.runMiles !== undefined && (
          <span>· {day.runMiles.toFixed(1)} mi</span>
        )}
      </p>
      <div className="border-y py-5">
        {day.note ? (
          <>
            <h3 className="mb-2 font-medium text-sm">Training note</h3>
            <p className="line-clamp-4 whitespace-pre-line text-pretty text-base leading-relaxed wrap-anywhere">
              {day.note}
            </p>
          </>
        ) : (
          <>
            <h3 className="mb-2 flex items-center gap-1.5 text-sm font-medium">
              <MapPin className="size-4 text-primary" /> Course note · {place}
            </h3>
            <p className="text-pretty text-base leading-relaxed">
              {description}
            </p>
          </>
        )}
      </div>
      <h3 className="mb-3 text-sm font-medium">Daily checklist</h3>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-2">
        {REQUIREMENTS.map(({ key, shortLabel, label }) => (
          <li
            key={key}
            className="flex items-center gap-2 text-sm text-muted-foreground"
            title={label}
          >
            {day[key] ? (
              <Check className="size-4 text-success" />
            ) : (
              <Circle className="size-3.5 text-foreground/30" />
            )}
            <span className="sr-only">
              {day[key] ? "Complete:" : "Not checked:"}
            </span>
            {shortLabel}
          </li>
        ))}
      </ul>
    </div>
  );
};

interface JournalProps {
  days: ChallengeDay[];
  isOwner: boolean;
  lastDay: ChallengeDay;
  onOpenDetails: () => void;
  onSelectDay: (index: number) => void;
  selectedDay: ChallengeDay;
}

export const ChallengeHero = ({
  days,
  isOwner,
  lastDay,
  onOpenDetails,
  onSelectDay,
  selectedDay,
}: JournalProps) => {
  const { dayIndex } = selectedDay;
  const position = `${(100 * (dayIndex - 1)) / Math.max(1, lastDay.dayIndex - 1)}%`;
  const finished = !lastDay.isToday && lastDay.dayIndex === days.length;
  const actionLabel = selectedDay.updatedAt ? "Full entry" : "See daily rules";
  const { perfectDays, totalMiles } = getChallengeStats(days);

  return (
    <>
      <header className="mb-6 sm:mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className={pageTitleVariants()}>75 Hard</h1>
          {finished && (
            <span className="flex items-center gap-2 text-sm font-medium">
              <Flag className="size-4 fill-primary text-primary" /> Challenge
              ended
            </span>
          )}
        </div>
        <p className="mt-3 text-pretty text-muted-foreground leading-relaxed sm:text-lg">
          Seventy-five days of NYC Marathon training and wedding prep, plotted
          one day at a time along the five-borough course.
        </p>
      </header>
      <div className="grid overflow-hidden rounded-xl border bg-card lg:grid-cols-[1.55fr_1fr]">
        <figure className="flex min-w-0 flex-col justify-center border-b bg-sunken lg:border-r lg:border-b-0">
          <MarathonCourseGraphic
            days={days}
            onSelectDay={onSelectDay}
            selectedDay={dayIndex}
          />
          <figcaption className="flex items-center gap-4 border-t bg-card px-4 py-3 font-mono text-xs text-muted-foreground sm:px-6 sm:py-4">
            <span className="shrink-0">
              {formatChallengeDate(days[0].date)}
            </span>
            <div className="group/scrub relative flex h-9 min-w-0 flex-1 items-center px-2">
              <div
                aria-hidden="true"
                className="relative h-1 w-full rounded-full bg-foreground/15 forced-colors:hidden"
              >
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: position }}
                />
                <span
                  className="absolute top-1/2 size-4 -translate-1/2 rounded-full border-2 border-card bg-primary shadow-card ring-primary/20 transition-[scale,box-shadow] duration-fast ease-out group-hover/scrub:ring-4 group-active/scrub:ring-6 group-has-focus-visible/scrub:ring-4 group-has-focus-visible/scrub:ring-ring motion-safe:group-hover/scrub:scale-110 motion-safe:group-active/scrub:scale-90"
                  style={{ left: position }}
                />
              </div>
              <input
                type="range"
                aria-label="Journal day"
                aria-valuetext={`Day ${dayIndex}, ${getCourseNote(dayIndex)[1]}`}
                className="absolute inset-0 size-full cursor-grab touch-pan-y opacity-0 active:cursor-grabbing disabled:cursor-default forced-colors:opacity-100"
                min={1}
                max={lastDay.dayIndex}
                disabled={lastDay.dayIndex === 1}
                value={dayIndex}
                onChange={(event) => onSelectDay(event.target.valueAsNumber)}
              />
            </div>
            <span className="shrink-0">
              {formatChallengeDate(lastDay.date)}
            </span>
          </figcaption>
        </figure>
        <section
          aria-label="Training journal"
          className="flex min-w-0 flex-col justify-center p-5 sm:p-8"
        >
          <div className="mb-2 flex items-center justify-between">
            <h2
              className="text-3xl font-medium tabular-nums sm:text-4xl"
              aria-live="polite"
              aria-atomic="true"
            >
              Day {dayIndex}
              <span className="ml-2 text-xl text-muted-foreground">
                / {days.length}
              </span>
            </h2>
            <div className="flex gap-1.5">
              <Button
                aria-label="Previous day"
                className={stepButton}
                variant="outline"
                size="icon-lg"
                disabled={dayIndex === 1}
                onClick={() => onSelectDay(dayIndex - 1)}
              >
                <ArrowLeft className="transition-transform duration-fast motion-safe:group-hover/button:-translate-x-0.5" />
              </Button>
              <Button
                aria-label="Next day"
                className={stepButton}
                variant="outline"
                size="icon-lg"
                disabled={dayIndex >= lastDay.dayIndex}
                onClick={() => onSelectDay(dayIndex + 1)}
              >
                <ArrowRight className="transition-transform duration-fast motion-safe:group-hover/button:translate-x-0.5" />
              </Button>
            </div>
          </div>
          <JournalEntry day={selectedDay} />
          {!selectedDay.isFuture && (
            <Button
              className="mt-5 self-start"
              variant="link"
              onClick={onOpenDetails}
            >
              {isOwner ? "Edit entry" : actionLabel}
              <ArrowRight />
            </Button>
          )}
        </section>
      </div>
      <p
        data-testid="tracker-stats"
        className="mt-4 flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm text-muted-foreground"
      >
        <span>July 13 – September 25, 2026</span>
        {perfectDays || totalMiles ? (
          <span>
            {perfectDays} perfect days · {totalMiles.toFixed(1)} miles logged
          </span>
        ) : (
          <span>Wedding in October · NYC Marathon in November</span>
        )}
      </p>
    </>
  );
};
