import { Link } from "@tanstack/react-router";
import type { LinkProps } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { CommitTower } from "@/components/home/commit-tower";
import { LacrosseBall } from "@/components/home/lacrosse-ball";
import { TowerLedger } from "@/components/home/tower-ledger";
import type { GitHubSnapshot } from "@/components/home/use-github-snapshot";
import { towerDays } from "@/lib/commit-tower";

import type { ContributionCalendar } from "../../../convex/lib/contributions";

const IntroLink = (props: LinkProps) => (
  <Link
    className="underline decoration-fill-4 decoration-2 underline-offset-4 transition-colors duration-fast hover:decoration-primary"
    {...props}
  />
);

export const Hero = ({
  snapshot,
  username,
}: {
  snapshot: GitHubSnapshot | null | undefined;
  username: string;
}) => {
  const [selected, setSelected] = useState<number | null>(null);
  // The snapshot is re-stored hourly; keying on its content means only a
  // changed calendar rebuilds the tower.
  const serialized = snapshot?.contributions
    ? JSON.stringify(snapshot.contributions)
    : null;
  const days = useMemo(
    () =>
      serialized
        ? towerDays(JSON.parse(serialized) as ContributionCalendar)
        : null,
    [serialized]
  );
  const ledgerDays = snapshot === undefined ? undefined : days;

  return (
    <section
      className="grid gap-4 md:grid-cols-[minmax(0,1fr)_22rem] md:items-center lg:grid-cols-[minmax(0,1fr)_30rem] xl:grid-cols-[minmax(0,1fr)_40rem]"
      data-tower-surface
    >
      <div className="max-w-xl">
        <h1 className="font-heading font-semibold text-5xl sm:text-6xl lg:text-7xl">
          Hey, I’m Gavin.
        </h1>
        <p className="mt-6 text-pretty font-medium text-xl leading-snug sm:mt-8 sm:text-2xl sm:leading-snug">
          I lead engineering at{" "}
          <IntroLink
            params={{ slug: "govdash-capture-cloud" }}
            to="/work/$slug"
          >
            GovDash
          </IntroLink>{" "}
          and still write code every day, mostly the agent platform and the
          plumbing under it. I played Division I lacrosse at Syracuse
          <LacrosseBall />
          and off the clock I make things like a{" "}
          <IntroLink to="/depths">pixel dungeon</IntroLink> and a{" "}
          <IntroLink to="/wallpaper-lab">shader lab</IntroLink>.
        </p>
        <p className="mt-6 text-muted-foreground sm:mt-8">
          The tower is my last year of commits. The ball is for throwing.
        </p>
      </div>

      <figure className="min-w-0">
        <CommitTower
          className="h-96 w-full md:h-120 lg:h-150"
          days={days}
          onPick={setSelected}
          selected={selected}
        />
        <TowerLedger
          days={ledgerDays}
          onSelect={setSelected}
          selected={selected}
          username={username}
        />
      </figure>
    </section>
  );
};
