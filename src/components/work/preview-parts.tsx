import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Eases a piece to its hovered state, and back. */
export const HOVER = "transition duration-slow ease-out";
export type MotionStyle = CSSProperties &
  Partial<Record<"--delay" | "--from" | "--was", string>>;

export const delay = (ms: number): MotionStyle => ({ "--delay": `${ms}ms` });

export const Plate = ({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: MotionStyle;
}) => (
  <div
    className={cn(
      "overflow-hidden rounded-xl border bg-raised shadow-raised inset-shadow-highlight",
      className
    )}
    style={style}
  >
    {children}
  </div>
);
