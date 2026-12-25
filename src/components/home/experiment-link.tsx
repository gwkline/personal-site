import { Link } from "@tanstack/react-router";

import type { Experiment } from "@/components/home/experiments";

export const ExperimentLink = ({
  children,
  className,
  item,
}: {
  children: React.ReactNode;
  className: string;
  item: Experiment;
}) =>
  item.href === undefined ? (
    <Link className={className} to={item.to}>
      {children}
    </Link>
  ) : (
    <a
      className={className}
      href={item.href}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children}
    </a>
  );
