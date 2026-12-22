import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

import { Eyebrow } from "@/components/page-header";
import { cn } from "@/lib/utils";

const sectionTitleVariants = cva(
  "font-heading font-semibold tracking-[-0.035em] text-balance",
  {
    defaultVariants: {
      size: "default",
    },
    variants: {
      size: {
        compact: "text-xl sm:text-2xl",
        default: "text-2xl sm:text-3xl",
        lg: "text-3xl sm:text-4xl",
      },
    },
  }
);

export const SectionHeader = ({
  action,
  description,
  eyebrow,
  id,
  marker,
  size = "default",
  title,
}: {
  action?: React.ReactNode;
  description?: React.ReactNode;
  eyebrow?: React.ReactNode;
  id?: string;
  /** Short index ("01") shown above the header beside a dithered rule. */
  marker?: string;
  title: React.ReactNode;
} & VariantProps<typeof sectionTitleVariants>) => (
  <header
    className="flex flex-col justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-end"
    data-slot="section-header"
  >
    {marker ? (
      <div aria-hidden="true" className="flex w-full items-center gap-3">
        <span className="font-mono text-micro text-muted-foreground tracking-[0.18em]">
          {marker}
        </span>
        <span className="dither-rule flex-1" />
      </div>
    ) : null}
    <div className="space-y-2">
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h2 className={cn(sectionTitleVariants({ size }))} id={id}>
        {title}
      </h2>
      {description ? (
        <p className="max-w-2xl text-muted-foreground text-sm leading-relaxed">
          {description}
        </p>
      ) : null}
    </div>
    {action}
  </header>
);

export { sectionTitleVariants };
