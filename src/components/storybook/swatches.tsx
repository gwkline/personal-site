import { Check } from "lucide-react";

import { useCopy } from "@/components/storybook/use-copy";
import { STORYBOOK_COPY } from "@/content/copy";
import { cn } from "@/lib/utils";

/** Color token swatches; clicking one copies its CSS variable. */
export const Swatches = ({
  className,
  tokens,
}: {
  className?: string;
  tokens: readonly string[];
}) => {
  const { copied, copy } = useCopy();
  return (
    <div className={cn("grid gap-3", className)}>
      {tokens.map((token) => {
        const value = `var(--${token})`;
        const isCopied = copied === value;
        return (
          <button
            className="group/swatch min-w-0 space-y-1.5 rounded-md text-left"
            key={token}
            onClick={() => copy(value)}
            type="button"
          >
            <span
              className="flex h-11 items-center justify-center rounded-lg border inset-shadow-well transition-transform duration-base ease-snap motion-safe:group-hover/swatch:-translate-y-1 motion-safe:group-active/swatch:scale-95"
              style={{ backgroundColor: value }}
            >
              {isCopied ? (
                <span className="rounded-full bg-background p-1 motion-safe:animate-in motion-safe:zoom-in-50">
                  <Check className="size-3 text-foreground" />
                </span>
              ) : null}
            </span>
            <span
              aria-live="polite"
              className="block truncate font-mono text-nano text-muted-foreground group-hover/swatch:text-foreground"
            >
              {isCopied ? STORYBOOK_COPY.frame.copied : token}
            </span>
          </button>
        );
      })}
    </div>
  );
};
