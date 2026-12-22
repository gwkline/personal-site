import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";

import { CommitTower } from "@/components/home/commit-tower";
import { TowerLedger } from "@/components/home/tower-ledger";
import type { GitHubSnapshot } from "@/components/home/use-github-snapshot";
import { Eyebrow } from "@/components/page-header";
import { towerDays } from "@/lib/commit-tower";

import type { ContributionCalendar } from "../../../convex/lib/contributions";

const DESTINATIONS = [
  { label: "Explore my work", to: "/work" },
  { label: "More about me", to: "/about" },
  { label: "Playground", to: "/playground" },
] as const;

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
      className="relative isolate -mx-4 flex min-h-184 flex-col justify-end overflow-hidden lg:flex-row lg:items-end lg:justify-between lg:gap-10 border-hero-glow/20 border-y bg-hero-night sm:-mx-6 lg:mx-0 lg:min-h-200 lg:rounded-3xl lg:border"
      data-tower-surface
    >
      <CommitTower days={days} onPick={setSelected} selected={selected} />
      <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-transparent from-45% to-hero-deep/90" />
      <div className="pointer-events-none absolute inset-0 hidden bg-linear-to-r from-hero-deep/70 via-hero-deep/25 via-45% to-transparent to-70% lg:block" />

      <div className="pointer-events-none relative z-10 max-w-3xl px-6 pt-88 pb-8 sm:px-10 sm:pb-10 lg:min-w-0 lg:flex-1 lg:py-12 lg:pr-0 lg:pl-14">
        <div className="pointer-events-auto max-w-2xl">
          <Eyebrow className="inline-flex rounded-full border border-hero-glow/25 bg-hero-deep/55 px-3 py-1.5 text-hero-light backdrop-blur-sm">
            Software craftsman · serial shipper
          </Eyebrow>
          <h1 className="mt-6 font-heading text-5xl font-semibold leading-[0.96] tracking-[-0.055em] text-hero-sand text-balance sm:text-6xl lg:text-7xl">
            Building dependable software for{" "}
            <span className="text-hero-glow">ambitious ideas.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-hero-haze sm:text-lg">
            I&apos;m Gavin, Head of Engineering at GovDash. I lead engineering
            and AI strategy while staying close to the architecture, the code,
            and the people using what we ship.
          </p>
          <nav
            aria-label="Homepage destinations"
            className="mt-7 flex flex-wrap gap-x-6 gap-y-3 border-white/15 border-t pt-5"
          >
            {DESTINATIONS.map(({ label, to }) => (
              <Link
                className="group flex items-center gap-2 font-mono text-micro text-hero-mist uppercase tracking-[0.12em] transition-colors duration-150 hover:text-hero-glow"
                key={to}
                to={to}
              >
                {label}
                <ArrowRight className="size-3.5 transition-transform duration-150 group-hover:translate-x-1" />
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <TowerLedger
        days={ledgerDays}
        onSelect={setSelected}
        selected={selected}
        username={username}
      />
    </section>
  );
};
