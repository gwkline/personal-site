const TONES = {
  amber:
    "[--tone:var(--chart-4)] [--tone-ink:color-mix(in_oklab,var(--tone)_70%,var(--foreground))]",
  blue: "[--tone:var(--chart-2)] [--tone-ink:color-mix(in_oklab,var(--tone)_85%,var(--foreground))]",
  green:
    "[--tone:var(--chart-3)] [--tone-ink:color-mix(in_oklab,var(--tone)_80%,var(--foreground))]",
  orange:
    "[--tone:var(--chart-1)] [--tone-ink:color-mix(in_oklab,var(--tone)_70%,var(--foreground))]",
  violet:
    "[--tone:var(--chart-5)] [--tone-ink:color-mix(in_oklab,var(--tone)_80%,var(--foreground))]",
} as const;

export const projectTones: Record<string, keyof typeof TONES> = {
  artestian: "violet",
  "full-stack-skeleton": "blue",
  "gorjian-platform": "green",
  "govdash-capture-cloud": "blue",
  homelab: "blue",
  "personal-site": "orange",
  plantry: "green",
  "pm-ivas": "amber",
  "whop-backend": "orange",
};

/** Sets `--tone`, a project's one color, and `--tone-ink`, the same color
 * with enough contrast for small text. */
export const getProjectTone = (slug: string): string =>
  TONES[projectTones[slug] ?? "orange"];
