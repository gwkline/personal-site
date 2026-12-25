import { createLoader, createStandardSchemaV1 } from "nuqs";
import { describe, expect, it } from "vitest";

import {
  resolveWallpaperControls,
  wallpaperSearchParams,
} from "./wallpaper-query";

const loadSearch = createLoader(wallpaperSearchParams);

describe("wallpaper query controls", () => {
  it.each([
    ["refraction", { balance: 0.65, density: 0.62, speed: 0.3 }],
    ["ascii", { balance: 0.46, density: 0.62, speed: 0.38 }],
  ])(
    "uses %s defaults when a link only supplies the mode",
    (mode, expected) => {
      const search = loadSearch(new URLSearchParams({ m: mode, p: "signal" }));

      expect(resolveWallpaperControls(search)).toMatchObject(expected);
    }
  );

  it("keeps explicit overrides even when they match Flow's defaults", async () => {
    const schema = createStandardSchemaV1(wallpaperSearchParams, {
      partialOutput: true,
    });
    const result = await schema["~standard"].validate({
      b: 0.5,
      g: 0,
      m: "refraction",
      s: 0.42,
    });

    expect(result).toEqual({
      value: { b: 0.5, g: 0, m: "refraction", s: 0.42 },
    });
    if (result.issues) {
      throw new Error("Expected valid wallpaper search parameters");
    }
    expect(resolveWallpaperControls(result.value)).toMatchObject({
      balance: 0.5,
      density: 0.62,
      grain: 0,
      speed: 0.42,
    });
  });

  it("keeps the Flow defaults with no search parameters", () => {
    expect(resolveWallpaperControls(loadSearch(new URLSearchParams()))).toEqual(
      {
        balance: 0.5,
        colorMorph: 0,
        contrast: 0.56,
        density: 0.5,
        energy: 0.58,
        grain: 0.12,
        phase: 0.5,
        scale: 0.38,
        speed: 0.42,
      }
    );
  });

  it("falls back to mode defaults for an unreadable slider value", () => {
    const search = loadSearch(new URLSearchParams("m=ascii&s=nope"));

    expect(resolveWallpaperControls(search).speed).toBe(0.38);
  });
});
