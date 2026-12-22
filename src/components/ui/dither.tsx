import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { ditherMask } from "@/lib/dither";
import type { DitherField } from "@/lib/dither";
import { cn } from "@/lib/utils";

const ditherVariants = cva(
  "pointer-events-none absolute inset-0 -z-10 transition-[--dither-gain] duration-reveal ease-out",
  {
    defaultVariants: {
      strength: "default",
      tone: "primary",
    },
    variants: {
      strength: {
        bold: "opacity-50",
        default: "opacity-30",
        soft: "opacity-15",
      },
      tone: {
        foreground: "bg-foreground",
        info: "bg-info",
        primary: "bg-primary",
        warning: "bg-warning",
      },
    },
  }
);

/**
 * The shared ordered-dither material: a field of one token color that
 * breaks into Bayer-thresholded blocks as it falls off, the same language
 * the commit tower is drawn in. Sits behind the content of a positioned
 * `isolate` parent. Set `--dither-gain` on an ancestor to grow or shrink
 * the field; the change steps through the matrix one block at a time.
 */
const Dither = ({
  block,
  className,
  density,
  from,
  reach,
  shape,
  strength,
  style,
  tone,
  ...props
}: ComponentProps<"span"> &
  DitherField &
  VariantProps<typeof ditherVariants>) => (
  <span
    aria-hidden="true"
    className={cn(ditherVariants({ strength, tone }), className)}
    data-slot="dither"
    style={{ ...ditherMask({ block, density, from, reach, shape }), ...style }}
    {...props}
  />
);

export { Dither };
