import { formatDistanceToNow } from "date-fns";
import { ArrowUpRight, Star } from "lucide-react";

import type { GitHubSnapshot } from "@/components/home/use-github-snapshot";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const MAX_ROWS = 4;
const SKELETON_ROWS = ["first", "second", "third", "fourth"] as const;

const ActivityList = ({ events }: { events: GitHubSnapshot["events"] }) => (
  <ul className="divide-y self-start border-y">
    {events.slice(0, MAX_ROWS).map((event) => (
      <li className="py-4" key={event.id}>
        <a
          className="group/event flex items-baseline justify-between gap-6 text-sm"
          href={`https://github.com/${event.repo}`}
          rel="noopener noreferrer"
          target="_blank"
        >
          <span className="min-w-0 truncate">
            {event.message}{" "}
            <span className="text-muted-foreground transition-colors group-hover/event:text-foreground">
              {event.repo.split("/").at(-1)}
            </span>
          </span>
          <time
            className="shrink-0 text-muted-foreground text-xs"
            dateTime={new Date(event.createdAt).toISOString()}
          >
            {formatDistanceToNow(new Date(event.createdAt), {
              addSuffix: true,
            })}
          </time>
        </a>
      </li>
    ))}
  </ul>
);

const RepoList = ({ repos }: { repos: GitHubSnapshot["repos"] }) => (
  <ul className="divide-y self-start border-y">
    {repos.slice(0, MAX_ROWS).map((repo) => (
      <li className="py-4" key={repo.name}>
        <a
          className="flex items-baseline justify-between gap-6 text-sm transition-colors hover:text-muted-foreground"
          href={repo.url}
          rel="noopener noreferrer"
          target="_blank"
        >
          <span className="min-w-0 truncate">{repo.name}</span>
          <span className="flex shrink-0 items-center gap-1 text-muted-foreground text-xs tabular-nums">
            {repo.language ? (
              <span className="mr-2">{repo.language}</span>
            ) : null}
            <Star aria-label="Stars" className="size-3" />
            {repo.stars}
          </span>
        </a>
      </li>
    ))}
  </ul>
);

/** What shipped most recently. The year's total lives in the tower caption. */
export const GitHubActivity = ({
  snapshot,
  username,
}: {
  snapshot: GitHubSnapshot | null | undefined;
  username: string;
}) => {
  const events = snapshot?.events ?? [];
  const repos = snapshot?.repos ?? [];
  const hasBoth = events.length > 0 && repos.length > 0;
  if (snapshot && events.length === 0 && repos.length === 0) {
    return null;
  }

  return (
    <section className="space-y-8" data-testid="github-activity" id="github">
      <SectionHeader
        action={
          <Button
            className="-ml-3 self-start sm:-mr-3 sm:ml-0 sm:self-auto"
            nativeButton={false}
            render={
              <a
                aria-label="View GitHub profile"
                href={`https://github.com/${username}`}
                rel="noopener noreferrer"
                target="_blank"
              />
            }
            size="sm"
            variant="ghost"
          >
            GitHub
            <ArrowUpRight />
          </Button>
        }
        size="compact"
        title="Recently shipped"
      />
      {snapshot ? (
        <div
          className={cn("grid gap-x-12 gap-y-8", hasBoth && "lg:grid-cols-2")}
        >
          {events.length > 0 ? <ActivityList events={events} /> : null}
          {repos.length > 0 ? <RepoList repos={repos} /> : null}
        </div>
      ) : (
        <div className="divide-y border-y">
          {SKELETON_ROWS.map((row) => (
            <div className="py-4" key={row}>
              <Skeleton className="h-5 w-full max-w-md" />
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
