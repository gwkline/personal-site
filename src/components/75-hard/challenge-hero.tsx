import { MarathonCourseGraphic } from "@/components/75-hard/marathon-course";
import { pageTitleVariants } from "@/components/page-header";
import type { ChallengeDay } from "@/lib/hard75";

export const ChallengeHero = ({
  days,
  equivalentDays,
  onSelectDay,
  streak,
  totalMiles,
}: {
  days: ChallengeDay[];
  equivalentDays: number;
  onSelectDay: (day: ChallengeDay) => void;
  streak: number;
  totalMiles: number;
}) => {
  const daysLogged = days.filter(
    (day) =>
      !day.isFuture &&
      (day.updatedAt > 0 ||
        day.completedCount > 0 ||
        Boolean(day.note) ||
        Boolean(day.progressPhotoUrl) ||
        Boolean(day.publicPhotoUrl) ||
        Boolean(day.runMiles))
  ).length;

  return (
    <header>
      <div className="flex flex-wrap items-baseline justify-between gap-4">
        <h1 className={pageTitleVariants()}>75 Hard</h1>
        <div
          className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted-foreground tabular-nums sm:gap-x-6 sm:text-base"
          data-testid="tracker-stats"
        >
          <span>
            <strong className="font-medium text-foreground">
              {daysLogged}/{days.length}
            </strong>{" "}
            days logged
          </span>
          <span>
            <strong className="font-medium text-foreground">{streak}</strong>
            -day streak
          </span>
          <span>
            <strong className="font-medium text-foreground">
              {totalMiles.toFixed(1)}
            </strong>{" "}
            miles
          </span>
        </div>
      </div>
      <p className="mt-4 text-muted-foreground leading-relaxed sm:text-lg">
        I took on 75 Hard while training for the NYC Marathon. Pick a day on the
        course to open the log.
      </p>
      <figure className="mt-6 sm:mt-8">
        <MarathonCourseGraphic
          days={days}
          equivalentDays={equivalentDays}
          onSelectDay={onSelectDay}
        />
        <figcaption className="mt-3 flex flex-wrap justify-between gap-x-4 gap-y-1 text-xs text-muted-foreground sm:text-sm">
          <span>July 13 – September 25, 2026</span>
          <span>Wedding in October · NYC Marathon in November</span>
        </figcaption>
      </figure>
    </header>
  );
};
