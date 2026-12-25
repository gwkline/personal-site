import { useEffect, useRef } from "react";

import { EXPERIMENT_FIELDS, startField } from "@/components/home/dither-field";
import type { ExperimentGraphic } from "@/components/home/experiments";
import { cn } from "@/lib/utils";

/** The accent each field's hot tone is drawn in, carried as the caret color. */
const ACCENTS: Record<ExperimentGraphic, string> = {
  depths: "caret-warning",
  endurance: "caret-primary",
  homelab: "caret-success",
  narrowing: "caret-info",
  storybook: "caret-info",
  wallpaper: "caret-info",
};

/**
 * The experiment as a procedural field in the site's ordered dither, drawn
 * straight onto the page with no frame. It moves while its link is hovered.
 */
export const ExperimentPreview = ({
  className,
  graphic,
}: {
  className?: string;
  graphic: ExperimentGraphic;
}) => {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (canvas.current) {
      return startField(canvas.current, EXPERIMENT_FIELDS[graphic]);
    }
  }, [graphic]);

  return (
    <canvas
      aria-hidden="true"
      className={cn(
        "block w-full text-foreground [image-rendering:pixelated]",
        ACCENTS[graphic],
        className
      )}
      ref={canvas}
    />
  );
};
