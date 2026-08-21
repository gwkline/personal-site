import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import type { ClassValue } from "clsx";

/**
 * Custom theme scales from styles.css must join their conflict groups or
 * tailwind-merge treats them as unknown classes and drops real conflicts.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["micro", "nano", "pico", "femto"] }],
      tracking: [{ tracking: ["label", "tag", "eyebrow"] }],
      "max-w": [{ "max-w": ["page", "article"] }],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
