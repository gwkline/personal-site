import { Link } from "@tanstack/react-router";
import type { LinkProps } from "@tanstack/react-router";
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { CommitTower } from "@/components/home/commit-tower";
import type { TowerHandle } from "@/components/home/commit-tower";
import { LacrosseBall } from "@/components/home/lacrosse-ball";
import { TowerLedger } from "@/components/home/tower-ledger";
import type { GitHubSnapshot } from "@/components/home/use-github-snapshot";
import { HOME_COPY } from "@/content/copy";
import { towerDays } from "@/lib/commit-tower";

import type { ContributionCalendar } from "../../../convex/lib/contributions";

const ENGAGED_KEY = "tower-engaged";

/** The last day with any commits: a quiet today never leaves the tower unlit. */
const latestActiveDay = (days: readonly { count: number }[]) => {
  for (let index = days.length - 1; index >= 0; index -= 1) {
    if ((days[index]?.count ?? 0) > 0) {
      return index;
    }
  }
  return null;
};

const subscribeToNothing = () => () => {
  // Nothing else writes the flag while the page is open.
};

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
  const [picked, setPicked] = useState<number | null>(null);
  // The hint is for a first visit only: it goes once anything is handled.
  const isFirstVisit = useSyncExternalStore(
    subscribeToNothing,
    () => localStorage.getItem(ENGAGED_KEY) === null,
    () => false
  );
  const [hasEngaged, setHasEngaged] = useState(false);
  const isHinting = isFirstVisit && !hasEngaged;
  const engage = useCallback(() => {
    setHasEngaged(true);
    localStorage.setItem(ENGAGED_KEY, "1");
  }, []);
  // Stable, because a new onPick restarts the tower.
  const setSelected = useCallback(
    (index: number) => {
      engage();
      setPicked(index);
    },
    [engage]
  );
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
  const selected = picked ?? (days ? latestActiveDay(days) : null);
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
      <div className="px-4 pt-10 sm:px-6 sm:pt-14 md:flex md:h-full md:max-w-xl md:flex-col md:justify-center md:gap-12 md:pt-10 md:pb-28 lg:max-w-2xl">
        <h1
          className="relative z-0 font-heading font-semibold text-6xl sm:text-8xl sm:leading-none xl:text-9xl xl:leading-none"
          data-ball-avoid
        >
          {HOME_COPY.hero.greetingLine1}
          <br />
          {HOME_COPY.hero.greetingLine2}
        </h1>
        <p
          className="relative z-20 mt-6 max-w-md text-pretty font-medium text-lg leading-snug sm:text-xl sm:leading-snug md:mt-0"
          data-ball-avoid
        >
          {HOME_COPY.hero.intro.beforeGovdash}
          <IntroLink
            params={{ slug: "govdash-capture-cloud" }}
            to="/work/$slug"
          >
            {HOME_COPY.hero.intro.govdashLabel}
          </IntroLink>
          {HOME_COPY.hero.intro.afterGovdash}
          <IntroLink to="/depths">{HOME_COPY.hero.intro.depthsLabel}</IntroLink>
          {HOME_COPY.hero.intro.afterDepths}
          <IntroLink to="/wallpaper-lab">
            {HOME_COPY.hero.intro.wallpaperLabel}
          </IntroLink>
          {HOME_COPY.hero.intro.afterWallpaper}
        </p>
      </div>
      <div
        className="pointer-events-none -mt-3 mr-14 h-92 md:absolute md:inset-y-0 md:right-0 md:bottom-20 md:left-[34%] md:mt-0 md:mr-0 md:h-auto"
        ref={stage}
      />
      <TowerLedger
        className="relative z-20 px-2 sm:px-4 md:absolute md:inset-x-0 md:bottom-4"
        days={ledgerDays}
        hint={isHinting}
        onSelect={setSelected}
        selected={selected}
        username={username}
      />
      <LacrosseBall onEngage={engage} tower={tower} />
    </section>
  );
};
