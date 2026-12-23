import { useMemo, useRef, useState } from "react";

import { CommitTower } from "@/components/home/commit-tower";
import type { TowerHandle } from "@/components/home/commit-tower";
import { DeskObjects } from "@/components/home/desk-objects";
import { LacrosseBall } from "@/components/home/lacrosse-ball";
import { NycClock } from "@/components/home/nyc-clock";
import { TowerLedger } from "@/components/home/tower-ledger";
import type { GitHubSnapshot } from "@/components/home/use-github-snapshot";
import { describeDay, towerDays } from "@/lib/commit-tower";

import type { ContributionCalendar } from "../../../convex/lib/contributions";

export const Hero = ({
  snapshot,
  username,
}: {
  snapshot: GitHubSnapshot | null | undefined;
  username: string;
}) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [hit, setHit] = useState<number | null>(null);
  const [story, setStory] = useState<string | null>(null);
  const benchRef = useRef<HTMLElement>(null);
  const towerBoxRef = useRef<HTMLDivElement>(null);
  const towerRef = useRef<TowerHandle>(null);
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

  const hitDay = hit === null ? null : days?.[hit];
  const caption =
    story ??
    (hitDay
      ? `You hit ${describeDay(hitDay)}. Go again.`
      : "Pick anything up. Or throw the ball at my year and see which day you hit.");

  return (
    <section
      className="relative -mx-4 grid grid-cols-[minmax(0,1fr)] overflow-x-clip px-4 sm:-mx-6 sm:px-6 md:grid-cols-[minmax(0,1fr)_20rem] lg:grid-cols-[minmax(0,1fr)_26rem] xl:grid-cols-[minmax(0,1fr)_38rem]"
      data-tower-surface
      ref={benchRef}
    >
      <div className="flex flex-col justify-between gap-7 max-md:border-foreground/70 max-md:border-b-2 md:pt-2">
        <div>
          <NycClock />
          <h1 className="mt-6 font-heading font-semibold text-5xl sm:text-6xl lg:mt-8 lg:text-7xl">
            Hey, I’m Gavin.
          </h1>
          <p className="mt-4 max-w-md text-lg text-muted-foreground leading-relaxed text-pretty sm:text-xl sm:leading-relaxed">
            I run engineering at GovDash and still write code every day. On the
            side, I make the stuff on this bench.
          </p>
        </div>
        <DeskObjects onNotice={setStory} />
      </div>

      <div ref={towerBoxRef}>
        <CommitTower
          className="h-96 w-full md:h-140 lg:h-150"
          days={days}
          onPick={setSelected}
          ref={towerRef}
          selected={selected}
        />
      </div>

      <p
        aria-live="polite"
        className="border-foreground/70 border-t-2 pt-4 text-muted-foreground text-sm text-pretty max-md:min-h-18 md:pr-8"
        data-testid="bench-caption"
      >
        {caption}
      </p>
      <div className="md:border-foreground/70 md:border-t-2">
        <TowerLedger
          days={ledgerDays}
          onSelect={setSelected}
          selected={selected}
          username={username}
        />
      </div>

      <LacrosseBall
        benchRef={benchRef}
        onHit={(day) => {
          setSelected(day);
          setHit(day);
        }}
        towerBoxRef={towerBoxRef}
        towerRef={towerRef}
      />
    </section>
  );
};
