import { describe, expect, it } from "vitest";

import { HOME_EXPERIMENTS, PLAYGROUND_EXPERIMENTS } from "./experiments";

describe("experiments", () => {
  it("features Homelab and ts-pattern 5.9.1 on Home and keeps Storybook off it", () => {
    const titles = HOME_EXPERIMENTS.map((item) => item.title);
    expect(titles).toEqual([
      "Wallpaper Lab",
      "Homelab",
      "ts-pattern",
      "Depths",
    ]);
    expect(titles).not.toContain("Storybook");

    const homelab = HOME_EXPERIMENTS.find((item) => item.title === "Homelab");
    expect(homelab?.href).toBe("https://github.com/gwkline/homelab");

    const tsPattern = HOME_EXPERIMENTS.find(
      (item) => item.title === "ts-pattern"
    );
    expect(tsPattern?.href).toBe(
      "https://github.com/gvergnaud/ts-pattern/releases/tag/v5.9.1"
    );
  });

  it("lists all six experiments on Playground with Storybook last", () => {
    expect(PLAYGROUND_EXPERIMENTS.map((item) => item.title)).toEqual([
      "Wallpaper Lab",
      "Homelab",
      "ts-pattern",
      "Depths",
      "75 Hard",
      "Storybook",
    ]);
  });
});
