import SiGithub from "@icons-pack/react-simple-icons/icons/SiGithub.mjs";
import { formatDistanceToNow } from "date-fns";
import {
  ArrowUpRight,
  CircleDot,
  FolderPlus,
  GitCommitHorizontal,
  GitFork,
  GitPullRequest,
  Rocket,
  Star,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { GitHubSnapshot } from "@/components/home/use-github-snapshot";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MonoLabel } from "@/components/ui/mono-label";
import { SectionHeader } from "@/components/ui/section-header";
import { Skeleton } from "@/components/ui/skeleton";
import {
  formatCount,
  formatDay,
  TOWER_CAPACITY,
  towerDays,
  towerStats,
} from "@/lib/commit-tower";

import type { ContributionCalendar } from "../../../convex/lib/contributions";

const EVENT_ICONS: Record<string, LucideIcon> = {
  branch: GitFork,
  create: FolderPlus,
  fork: GitFork,
  issue: CircleDot,
  merge: GitPullRequest,
  pr: GitPullRequest,
  push: GitCommitHorizontal,
  release: Rocket,
};

const EventIcon = ({ kind }: { kind: string }) => {
  const Icon = EVENT_ICONS[kind] ?? SiGithub;
  return (
    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-background/60 text-muted-foreground">
      <Icon className="size-4" />
    </span>
  );
};

const Stat = ({
  detail,
  label,
  value,
}: {
  detail?: string;
  label: string;
  value: string;
}) => (
  <div className="bg-card px-5 py-4">
    <dt>
      <MonoLabel tracking="label">{label}</MonoLabel>
    </dt>
    <dd className="mt-1.5 flex items-baseline gap-2">
      <span className="font-heading text-2xl font-semibold tracking-[-0.035em] tabular-nums sm:text-3xl">
        {value}
      </span>
      {detail ? (
        <span className="truncate text-muted-foreground text-xs">{detail}</span>
      ) : null}
    </dd>
  </div>
);

/** The numbers behind the tower, for the same days it is built from. */
const YearStats = ({ calendar }: { calendar: ContributionCalendar }) => {
  const stats = towerStats(towerDays(calendar));
  return (
    <dl
      className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-4"
      data-testid="github-year-stats"
    >
      <Stat
        detail="past year"
        label="Contributions"
        value={formatCount(stats.total)}
      />
      <Stat
        detail={`of ${Math.min(calendar.counts.length, TOWER_CAPACITY)}`}
        label="Active days"
        value={formatCount(stats.activeDays)}
      />
      <Stat
        detail={
          stats.currentStreak > 0 ? `${stats.currentStreak} running` : undefined
        }
        label="Longest streak"
        value={`${stats.longestStreak}d`}
      />
      <Stat
        detail={stats.busiest ? formatDay(stats.busiest.date) : undefined}
        label="Busiest day"
        value={formatCount(stats.busiest?.count ?? 0)}
      />
    </dl>
  );
};

const GitHubActivity = ({
  snapshot,
  username,
}: {
  snapshot: GitHubSnapshot | null | undefined;
  username: string;
}) => {
  if (snapshot === undefined || snapshot === null) {
    return (
      <section className="space-y-7" id="github">
        <SectionHeader
          description="The year the tower is built from, and what shipped most recently."
          eyebrow="Live from GitHub"
          marker="02"
          title="Recently shipping"
        />
        <div className="grid gap-4 lg:grid-cols-5">
          <Card className="gap-3 lg:col-span-3" variant="muted">
            {[0, 1, 2].map((index) => (
              <div className="flex items-center gap-3 px-6" key={index}>
                <Skeleton className="size-8 rounded-lg" />
                <Skeleton className="h-4 flex-1" />
              </div>
            ))}
          </Card>
          <Card className="gap-3 lg:col-span-2" variant="muted">
            {[0, 1, 2].map((index) => (
              <div className="flex items-center gap-3 px-6" key={index}>
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="size-4" />
              </div>
            ))}
          </Card>
        </div>
      </section>
    );
  }

  const { contributions, events, repos } = snapshot;
  if (!contributions && events.length === 0 && repos.length === 0) {
    return null;
  }

  return (
    <section className="space-y-7" id="github" data-testid="github-activity">
      <SectionHeader
        action={
          <Button
            nativeButton={false}
            render={
              <a
                aria-label="View GitHub profile"
                href={`https://github.com/${username}`}
                rel="noreferrer"
                target="_blank"
              />
            }
            size="sm"
            variant="ghost"
          >
            <SiGithub className="size-4" />
            Follow along
            <ArrowUpRight />
          </Button>
        }
        description="The year the tower is built from, and what shipped most recently."
        eyebrow="Live from GitHub"
        marker="02"
        title="Recently shipping"
      />

      {contributions ? <YearStats calendar={contributions} /> : null}

      <div className="grid gap-4 lg:grid-cols-5">
        {events.length > 0 ? (
          <Card className="lg:col-span-3" variant="muted">
            <ul className="divide-y">
              {events.map((event) => (
                <li
                  className="flex items-center gap-3 px-5 py-3.5"
                  key={event.id}
                >
                  <EventIcon kind={event.kind} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm leading-snug">
                      {event.message}{" "}
                      <a
                        className="font-medium text-foreground/80 transition-colors hover:text-primary"
                        href={`https://github.com/${event.repo}`}
                        rel="noreferrer"
                        target="_blank"
                      >
                        {event.repo}
                      </a>
                    </p>
                    <MonoLabel className="mt-0.5" tracking="label">
                      {formatDistanceToNow(new Date(event.createdAt), {
                        addSuffix: true,
                      })}
                    </MonoLabel>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}

        {repos.length > 0 ? (
          <Card
            className={events.length > 0 ? "lg:col-span-2" : "lg:col-span-5"}
            variant="muted"
          >
            <ul className="divide-y">
              {repos.map((repo) => (
                <li key={repo.name}>
                  <a
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/60"
                    href={repo.url}
                    rel="noreferrer"
                    target="_blank"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-sm">
                        {repo.name}
                      </p>
                      {repo.description ? (
                        <p className="mt-0.5 truncate text-muted-foreground text-xs">
                          {repo.description}
                        </p>
                      ) : null}
                    </div>
                    <span className="flex shrink-0 items-center gap-1 font-mono text-xs text-muted-foreground">
                      {repo.language ? (
                        <span className="mr-1 hidden sm:inline">
                          {repo.language}
                        </span>
                      ) : null}
                      <Star className="size-3.5" />
                      {repo.stars}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Card>
        ) : null}
      </div>
    </section>
  );
};

export { GitHubActivity };
