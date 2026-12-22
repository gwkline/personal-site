#!/usr/bin/env bun
/**
 * Keeps style decisions inside the design tokens in src/styles.css.
 *
 * Fails when source reaches around the token layer: literal colors,
 * Tailwind palette colors, arbitrary type sizes, tracking, shadows, radii
 * or easing, numeric durations, or tokens the reset removed.
 *
 * Data that is not chrome is exempt: shader, sprite and wallpaper palette
 * modules (plain .ts), and the few lines listed in ALLOW with a reason.
 */
const ROOT = `${import.meta.dir}/../src`;
const glob = new Bun.Glob("**/*.{ts,tsx}");

const PALETTE =
  "white|black|slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";
const COLOR_PREFIX =
  "bg|text|border|ring|fill|stroke|from|via|to|shadow|outline|decoration|divide|accent|caret|placeholder|ring-offset|inset-shadow|inset-ring";

interface Rule {
  kind: string;
  hint: string;
  pattern: RegExp;
  /** Only .tsx files hold chrome; .ts modules may hold palette data. */
  tsxOnly?: boolean;
}

const RULES: Rule[] = [
  {
    hint: "use a semantic role (bg-card, text-muted-foreground, var(--primary))",
    kind: "literal-color",
    pattern:
      /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![0-9a-zA-Z])|\b(?:rgba?|hsla?)\(/gu,
    tsxOnly: true,
  },
  {
    hint: "use a semantic role; inside a world, set data-world and use the same roles",
    kind: "palette-color",
    pattern: new RegExp(
      `(?<![\\w-])(?:${COLOR_PREFIX})-(?:${PALETTE})(?:-\\d{2,3})?(?![\\w-])`,
      "gu"
    ),
  },
  {
    hint: "world palettes are scoped: set data-world and use semantic roles",
    kind: "world-token",
    pattern:
      /(?<![\w-])(?:hero|depths|lab|art)-(?:night|deep|navy|blue|sand|mist|haze|glow|ember|light|abyss|cave|panel|stone|shard|parchment|bone|lilac|mauve|slate|cream|flame|amber|gold)(?![\w-])/gu,
  },
  {
    hint: "use a type step (text-nano, text-micro, text-xs ...)",
    kind: "arbitrary-text-size",
    pattern: /text-\[(?:\d+(?:\.\d+)?(?:px|rem|em)|0?\.\d+)\]/gu,
  },
  {
    hint: "use text-nano or text-micro",
    kind: "removed-type-step",
    pattern: /(?<![\w-])text-(?:pico|femto)(?![\w-])/gu,
  },
  {
    hint: "type steps carry tracking; labels use tracking-label, -tag or -eyebrow",
    kind: "tracking",
    pattern:
      /(?<![\w-])-?tracking-(?:\[[^\]]*\]|tighter|tight|wide|wider|widest)(?![\w-])/gu,
  },
  {
    hint: "use shadow-field, -card, -raised, -popover, -dialog, -glow or an inset-shadow-* role",
    kind: "shadow",
    pattern:
      /(?<![\w-])(?:(?:inset-|drop-)?shadow-\[(?!color:)[^\]]*\]|shadow-(?:2xs|xs|sm|md|lg|xl|2xl|inner|elevation-\d)|inset-shadow-(?:2xs|xs|sm))(?![\w-])/gu,
  },
  {
    hint: "use the radius ladder: xs, sm, md, lg, xl, 2xl, full",
    kind: "radius",
    pattern:
      /(?<![\w-])rounded(?:-(?:[trblse]|[tb][lr]|[se][se]))?(?:-\[(?!inherit\])[^\]]*\]|-(?:3xl|4xl))(?![\w-])/gu,
  },
  {
    hint: "use duration-instant, -fast, -base, -slow or -reveal",
    kind: "duration",
    pattern:
      /(?<![\w-])duration-(?:[1-9]\d*|\[(?!calc\(var\()[^\]]*\])(?![\w-])/gu,
  },
  {
    hint: "use ease-out, ease-in, ease-in-out, ease-glide or ease-snap",
    kind: "easing",
    pattern: /(?<![\w-])ease-\[[^\]]*\]/gu,
  },
  {
    hint: "renamed: use raised / sunken",
    kind: "removed-token",
    pattern:
      /surface-(?:raised|sunken)|--radius\)|--color-(?:hero|depths|lab|art)-/gu,
  },
];

/** Lines allowed to break a rule, each with the reason it is not chrome. */
const ALLOW: { file: string; kind: string; match: RegExp; why: string }[] = [
  {
    file: "src/components/auth-dialog.tsx",
    kind: "literal-color",
    match: /fill="#(?:4285F4|34A853|FBBC05|EA4335)"/u,
    why: "Google logo brand colors",
  },
  {
    file: "src/routes/__root.tsx",
    kind: "literal-color",
    match: /content: "#f26a1b"/u,
    why: "theme-color meta tag cannot read CSS variables",
  },
  {
    file: "src/components/ui/chart.tsx",
    kind: "literal-color",
    match: /stroke='#(?:ccc|fff)'/u,
    why: "selectors matching colors Recharts hard-codes",
  },
];

interface Hit {
  file: string;
  hint: string;
  kind: string;
  line: number;
  text: string;
}

const isAllowed = (file: string, kind: string, line: string): boolean =>
  ALLOW.some(
    (entry) =>
      entry.file === file && entry.kind === kind && entry.match.test(line)
  );

const hits: Hit[] = [];

for await (const rel of glob.scan({ cwd: ROOT, onlyFiles: true })) {
  if (rel === "routeTree.gen.ts") {
    continue;
  }
  const file = `src/${rel}`;
  const content = await Bun.file(`${ROOT}/${rel}`).text();
  for (const [i, line] of content.split("\n").entries()) {
    for (const rule of RULES) {
      if (rule.tsxOnly && !rel.endsWith(".tsx")) {
        continue;
      }
      if (isAllowed(file, rule.kind, line)) {
        continue;
      }
      for (const m of line.matchAll(rule.pattern)) {
        hits.push({
          file,
          hint: rule.hint,
          kind: rule.kind,
          line: i + 1,
          text: m[0],
        });
      }
    }
  }
}

if (process.argv.includes("--count-only")) {
  console.log(hits.length);
} else if (hits.length > 0) {
  for (const h of hits) {
    console.log(`${h.file}:${h.line}: ${h.kind} ${h.text}\n    ${h.hint}`);
  }
  console.error(
    `\n${hits.length} style value(s) bypass the design tokens. See src/styles.css for the token tiers.`
  );
  process.exit(1);
} else {
  console.log("style hygiene: clean");
}
