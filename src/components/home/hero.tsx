import { Link } from "@tanstack/react-router";
import type { LinkProps } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";

import { CommitTower } from "@/components/home/commit-tower";
import type { TowerHandle } from "@/components/home/commit-tower";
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
  const stage = useRef<HTMLDivElement>(null);
  const tower = useRef<TowerHandle>(null);

  return (
    <section
      className="relative isolate -mx-4 -mt-10 flex flex-col sm:-mx-6 sm:-mt-14 md:block md:h-[calc(100svh-4rem)] md:max-h-240 md:min-h-160"
      data-tower-surface
    >
      <CommitTower
        className="absolute inset-0 z-10"
        days={days}
        handleRef={tower}
        onPick={setSelected}
        selected={selected}
        stageRef={stage}
      />
      <div className="px-4 pt-10 sm:px-6 sm:pt-14 md:flex md:h-full md:max-w-xl md:flex-col md:justify-between md:pt-16 md:pb-28 lg:max-w-2xl">
        <h1
          className="relative z-0 font-heading font-semibold text-6xl sm:text-8xl sm:leading-none xl:text-9xl xl:leading-none"
          data-ball-avoid
        >
          Hey, I’m
          <br />
          Gavin.
        </h1>
        <p
          className="relative z-20 mt-6 max-w-md text-pretty font-medium text-lg leading-snug sm:text-xl sm:leading-snug md:mt-0"
          data-ball-avoid
        >
          I lead engineering at{" "}
          <IntroLink
            params={{ slug: "govdash-capture-cloud" }}
            to="/work/$slug"
          >
            GovDash
          </IntroLink>{" "}
          and still write code every day, mostly the agent platform and the
          plumbing under it. I played Division I lacrosse at Syracuse, and off
          the clock I make things like a{" "}
          <IntroLink to="/depths">pixel dungeon</IntroLink> and a{" "}
          <IntroLink to="/wallpaper-lab">shader lab</IntroLink>.
        </p>
      </div>
      <div
        className="pointer-events-none -mt-3 mr-14 h-92 md:absolute md:inset-y-0 md:right-0 md:bottom-20 md:left-[34%] md:mt-0 md:mr-0 md:h-auto"
        ref={stage}
      />
      <TowerLedger
        className="relative z-20 px-2 sm:px-4 md:absolute md:inset-x-0 md:bottom-4"
        days={ledgerDays}
        onSelect={setSelected}
        selected={selected}
        username={username}
      />
      <LacrosseBall tower={tower} />
    </section>
  );
};
