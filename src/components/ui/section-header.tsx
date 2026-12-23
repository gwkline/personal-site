import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const sectionTitleVariants = cva("font-heading font-medium text-balance", {
  defaultVariants: {
    size: "default",
  },
  variants: {
    size: {
      compact: "text-xl sm:text-2xl",
      default: "text-2xl sm:text-3xl",
      lg: "text-3xl",
    },
  },
});

export const SectionHeader = ({
  action,
  description,
  id,
  size = "default",
  title,
}: {
  action?: React.ReactNode;
  description?: React.ReactNode;
  /** @deprecated No longer rendered. */
  eyebrow?: React.ReactNode;
  id?: string;
  /** @deprecated No longer rendered. */
  marker?: string;
  title: React.ReactNode;
} & VariantProps<typeof sectionTitleVariants>) => (
  <header
    className="flex flex-col justify-between gap-4 sm:flex-row sm:flex-wrap sm:items-end"
    data-slot="section-header"
  >
    <div className="space-y-2">
      <h2 className={cn(sectionTitleVariants({ size }))} id={id}>
        {title}
      </h2>
      {description ? (
        <p className="max-w-2xl text-base text-muted-foreground leading-relaxed">
          {description}
        </p>
      ) : null}
    </div>
    {action ? <div className="shrink-0">{action}</div> : null}
  </header>
);

export { sectionTitleVariants };
