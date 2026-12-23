import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const monoLabelVariants = cva("font-normal", {
  defaultVariants: {
    size: "default",
    tone: "muted",
    tracking: "tag",
  },
  variants: {
    size: {
      default: "text-xs",
      xs: "text-nano",
    },
    tone: {
      inherit: "",
      muted: "text-muted-foreground",
      /** Kept for callers; labels no longer carry the accent. */
      primary: "text-muted-foreground",
    },
    tracking: {
      eyebrow: "font-sans tracking-eyebrow",
      label: "font-mono tracking-label",
      tag: "font-mono tracking-tag",
    },
  },
});

const MonoLabel = ({
  className,
  render,
  size = "default",
  tone = "muted",
  tracking = "tag",
  ...props
}: useRender.ComponentProps<"p"> & VariantProps<typeof monoLabelVariants>) =>
  useRender({
    defaultTagName: "p",
    props: mergeProps<"p">(
      {
        className: cn(monoLabelVariants({ size, tone, tracking }), className),
      },
      props
    ),
    render,
    state: {
      size,
      slot: "mono-label",
      tone,
      tracking,
    },
  });

export { MonoLabel, monoLabelVariants };
