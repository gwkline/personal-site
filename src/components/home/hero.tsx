import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";

import { CommitTower } from "@/components/home/commit-tower";
import { TowerLedger } from "@/components/home/tower-ledger";
import type { GitHubSnapshot } from "@/components/home/use-github-snapshot";
import { Button } from "@/components/ui/button";
import { HOME_COPY } from "@/content/copy";
import { towerDays } from "@/lib/commit-tower";

import type { ContributionCalendar } from "../../../convex/lib/contributions";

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
      <div>
        <h1 className="font-heading font-semibold text-5xl sm:text-6xl lg:text-7xl">
          {HOME_COPY.hero.title}
        </h1>
        <p className="mt-5 max-w-md text-lg text-muted-foreground leading-relaxed text-pretty sm:mt-6 sm:text-xl sm:leading-relaxed">
          {HOME_COPY.hero.description}
        </p>
        <nav
          aria-label="Homepage destinations"
          className="mt-7 flex items-center gap-2 sm:mt-9"
        >
          <Button
            className="px-4"
            nativeButton={false}
            render={<Link to="/work" />}
            size="lg"
          >
            {HOME_COPY.hero.primaryAction}
            <ArrowRight />
          </Button>
          <Button
            className="px-4"
            nativeButton={false}
            render={<Link to="/about" />}
            size="lg"
            variant="ghost"
          >
            {HOME_COPY.hero.secondaryAction}
          </Button>
        </nav>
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
