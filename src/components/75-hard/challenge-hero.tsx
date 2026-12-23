import {
  ArrowLeft,
  ArrowRight,
  Check,
  Circle,
  Flag,
  MapPin,
} from "lucide-react";

import { MarathonCourseGraphic } from "@/components/75-hard/marathon-course";
import { pageTitleVariants } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import type { ChallengeDay } from "@/lib/hard75";
import {
  formatChallengeDate,
  getChallengeStats,
  REQUIREMENTS,
} from "@/lib/hard75";

const courseNotes = [
  [
    1,
    "Staten Island",
    "The first climb starts at the gun. The Verrazzano-Narrows Bridge is the highest point on the course.",
  ],
  [
    7,
    "Brooklyn",
    "The course settles into a long straight run up Fourth Avenue, from Bay Ridge to the turn at Atlantic Avenue.",
  ],
  [
    19,
    "Fort Greene",
    "After the turn at Barclays Center, the course bends east through Fort Greene and out toward Bedford Avenue.",
  ],
  [
    24,
    "Greenpoint",
    "North of Williamsburg, Manhattan Avenue leads to the Pulaski Bridge and the halfway mark.",
  ],
  [
    29,
    "Queens",
    "A short stretch through Long Island City separates two climbs: the Pulaski and Queensboro bridges.",
  ],
  [
    33,
    "Queensboro Bridge",
    "There are no spectators on the bridge. The crowd on First Avenue is waiting just around the bend.",
  ],
  [
    37,
    "First Avenue",
    "From the foot of the bridge, runners can see straight up First Avenue toward the Bronx.",
  ],
  [
    50,
    "The Bronx",
    "Two bridges bookend the shortest borough visit: in over Willis Avenue and out over Madison Avenue.",
  ],
  [
    62,
    "Fifth Avenue",
    "Back in Manhattan, the course loops around Marcus Garvey Park before the long climb alongside Central Park.",
  ],
  [
    69,
    "Central Park",
    "The route winds through the park, slips out onto Central Park South and turns back in at Columbus Circle.",
  ],
  [
    75,
    "The finish",
    "One last uphill in Central Park, just past Tavern on the Green. Five boroughs and 26.2 miles from the start.",
  ],
] as const;

const JournalEntry = ({ day }: { day: ChallengeDay }) => {
  const emptyStatus = day.isFuture ? "Upcoming" : "No entry";
  const [, place, description] =
    courseNotes.findLast(([start]) => start <= day.dayIndex) ?? courseNotes[0];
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
          My training journal for the NYC Marathon, one day at a time along the
          course.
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
            <input
              type="range"
              aria-label="Journal day"
              aria-valuetext={`Day ${dayIndex}`}
              className="h-8 min-w-0 flex-1 cursor-pointer accent-primary"
              min={1}
              max={lastDay.dayIndex}
              disabled={lastDay.dayIndex === 1}
              value={dayIndex}
              onChange={(event) => onSelectDay(event.target.valueAsNumber)}
            />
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
                variant="outline"
                size="icon-lg"
                disabled={dayIndex === 1}
                onClick={() => onSelectDay(dayIndex - 1)}
              >
                <ArrowLeft />
              </Button>
              <Button
                aria-label="Next day"
                variant="outline"
                size="icon-lg"
                disabled={dayIndex >= lastDay.dayIndex}
                onClick={() => onSelectDay(dayIndex + 1)}
              >
                <ArrowRight />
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
