import { useQuery } from "convex/react";
import { CalendarDays, ChevronDown } from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { ChallengeHero } from "@/components/75-hard/challenge-hero";
import { DayDetail } from "@/components/75-hard/day-detail";
import { ProgressOverview } from "@/components/75-hard/progress-overview";
import { TrackerGrid } from "@/components/75-hard/tracker-grid";
import { buildChallengeDays, DEFAULT_CHALLENGE } from "@/lib/hard75";

import { api } from "../../../convex/_generated/api";

export const LongRunPage = () => {
  const result = useQuery(api.hard75.get);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const journal = useRef<HTMLDivElement>(null);
  const challenge = result?.challenge ?? DEFAULT_CHALLENGE;
  const progress = result?.days;
  const days = useMemo(
    () => buildChallengeDays(challenge, progress ?? []),
    [challenge, progress]
  );
  const lastDay = days.findLast((day) => !day.isFuture) ?? days[0];
  const lastEntry = days.findLast((day) => day.updatedAt && !day.isFuture);
  const selectedDay =
    days.find((day) => day.dayIndex === selectedDayIndex) ??
    (lastDay.isToday ? lastDay : (lastEntry ?? lastDay));
  const isOwner = result?.isOwner ?? false;

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="scroll-mt-24 outline-none" ref={journal} tabIndex={-1}>
        <ChallengeHero
          days={days}
          isOwner={isOwner}
          lastDay={lastDay}
          onOpenDetails={() => setDetailsOpen(true)}
          onSelectDay={setSelectedDayIndex}
          selectedDay={selectedDay}
        />
      </div>
      <section className="border-y">
        <button
          aria-expanded={expanded}
          className="flex w-full items-center gap-3 py-5 text-left font-medium hover:text-info"
          onClick={() => setExpanded(!expanded)}
          type="button"
        >
          <CalendarDays className="size-5 text-muted-foreground" />
          {lastEntry ? "Calendar and training stats" : "All 75 days"}
          <ChevronDown
            className={`ml-auto size-4 transition-transform duration-base ${expanded ? "rotate-180" : ""}`}
          />
        </button>
        {expanded && (
          <div className="space-y-10 py-6">
            <TrackerGrid
              days={days}
              onSelectDay={(day) => {
                setSelectedDayIndex(day.dayIndex);
                setExpanded(false);
                journal.current?.focus({ preventScroll: true });
                journal.current?.scrollIntoView({ block: "start" });
              }}
              selectedDay={selectedDay.dayIndex}
            />
            {lastEntry && <ProgressOverview days={days} />}
          </div>
        )}
      </section>
      <DayDetail
        day={selectedDay}
        isOwner={isOwner}
        onOpenChange={setDetailsOpen}
        open={detailsOpen}
      />
    </div>
  );
};
