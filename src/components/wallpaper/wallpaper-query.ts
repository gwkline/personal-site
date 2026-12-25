import {
  parseAsBoolean,
  parseAsFloat,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
} from "nuqs";

import { WALLPAPER_MODE_IDS } from "@/components/wallpaper/wallpaper-types";
import type { WallpaperMode } from "@/components/wallpaper/wallpaper-types";

export const WALLPAPER_QUERY_DEFAULTS = {
  customColor0: "#070914",
  customColor1: "#ff5c35",
  customColor2: "#ffc857",
  customColor3: "#f7f1e3",
  ecoMode: false,
  grain: 0.12,
  mode: "aurora",
  paletteId: "solar",
  seed: 2049,
} as const;

export const wallpaperSearchParams = {
  b: parseAsFloat,
  c: parseAsFloat,
  c0: parseAsString.withDefault(WALLPAPER_QUERY_DEFAULTS.customColor0),
  c1: parseAsString.withDefault(WALLPAPER_QUERY_DEFAULTS.customColor1),
  c2: parseAsString.withDefault(WALLPAPER_QUERY_DEFAULTS.customColor2),
  c3: parseAsString.withDefault(WALLPAPER_QUERY_DEFAULTS.customColor3),
  cm: parseAsFloat,
  d: parseAsFloat,
  e: parseAsBoolean.withDefault(WALLPAPER_QUERY_DEFAULTS.ecoMode),
  g: parseAsFloat,
  m: parseAsStringLiteral(WALLPAPER_MODE_IDS).withDefault(
    WALLPAPER_QUERY_DEFAULTS.mode
  ),
  p: parseAsString.withDefault(WALLPAPER_QUERY_DEFAULTS.paletteId),
  ph: parseAsFloat,
  s: parseAsFloat,
  sc: parseAsFloat,
  seed: parseAsInteger.withDefault(WALLPAPER_QUERY_DEFAULTS.seed),
  w: parseAsFloat,
};

/** The nine tunable controls and their short query keys. Single source of
 * truth: search params, studio state, and every mutation site derive from
 * this map. */
export const CONTROL_QUERY_KEYS = {
  balance: "b",
  colorMorph: "cm",
  contrast: "c",
  density: "d",
  energy: "w",
  grain: "g",
  phase: "ph",
  scale: "sc",
  speed: "s",
} as const;

export type ControlKey = keyof typeof CONTROL_QUERY_KEYS;
export type ControlValues = Record<ControlKey, number>;
export const CONTROL_KEYS = Object.keys(CONTROL_QUERY_KEYS) as ControlKey[];

const MODE_DEFAULTS: Record<WallpaperMode, Omit<ControlValues, "grain">> = {
  ascii: {
    balance: 0.46,
    colorMorph: 0,
    contrast: 0.62,
    density: 0.62,
    energy: 0.58,
    phase: 0.52,
    scale: 0.48,
    speed: 0.38,
  },
  aurora: {
    balance: 0.5,
    colorMorph: 0,
    contrast: 0.56,
    density: 0.5,
    energy: 0.58,
    phase: 0.5,
    scale: 0.38,
    speed: 0.42,
  },
  interference: {
    balance: 0.52,
    colorMorph: 0,
    contrast: 0.64,
    density: 0.45,
    energy: 0.5,
    phase: 0.48,
    scale: 0.42,
    speed: 0.3,
  },
  refraction: {
    balance: 0.65,
    colorMorph: 0,
    contrast: 0.56,
    density: 0.62,
    energy: 0.6,
    phase: 0.44,
    scale: 0.4,
    speed: 0.3,
  },
  topography: {
    balance: 0.48,
    colorMorph: 0,
    contrast: 0.6,
    density: 0.58,
    energy: 0.52,
    phase: 0.57,
    scale: 0.45,
    speed: 0.25,
  },
};

export const getWallpaperControlDefaults = (
  mode: WallpaperMode
): ControlValues => ({
  ...MODE_DEFAULTS[mode],
  grain: WALLPAPER_QUERY_DEFAULTS.grain,
});

type ControlParam = (typeof CONTROL_QUERY_KEYS)[ControlKey];

type WallpaperControlSearch = Partial<Record<ControlParam, number | null>> & {
  m?: WallpaperMode;
};

export const resolveWallpaperControls = (
  search: WallpaperControlSearch
): ControlValues => {
  const controls = getWallpaperControlDefaults(
    search.m ?? WALLPAPER_QUERY_DEFAULTS.mode
  );
  for (const key of CONTROL_KEYS) {
    controls[key] = search[CONTROL_QUERY_KEYS[key]] ?? controls[key];
  }
  return controls;
};

export const controlsToQuery = (
  controls: ControlValues
): Record<ControlParam, number> =>
  Object.fromEntries(
    Object.entries(controls).map(([key, value]) => [
      CONTROL_QUERY_KEYS[key as ControlKey],
      value,
    ])
  ) as Record<ControlParam, number>;
