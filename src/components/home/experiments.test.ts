import { describe, expect, it } from "vitest";

import { HOME_EXPERIMENTS, PLAYGROUND_EXPERIMENTS } from "./experiments";

describe("experiments", () => {
  it("features ts-pattern 5.9.1 and on-site experiments on Home without Homelab or Storybook", () => {
    const titles = HOME_EXPERIMENTS.map((item) => item.title);
    expect(titles).toEqual([
      "Wallpaper Lab",
      "ts-pattern",
      "Depths",
      "75 Hard",
    ]);
    expect(titles).not.toContain("Homelab");
    expect(titles).not.toContain("Storybook");

    const tsPattern = HOME_EXPERIMENTS.find(
      (item) => item.title === "ts-pattern"
    );
    expect(tsPattern?.href).toBe(
      "https://github.com/gvergnaud/ts-pattern/releases/tag/v5.9.1"
    );
  });

  it("lists all five experiments on Playground with Storybook last", () => {
    expect(PLAYGROUND_EXPERIMENTS.map((item) => item.title)).toEqual([
      "Wallpaper Lab",
      "ts-pattern",
      "Depths",
      "75 Hard",
      "Storybook",
    ]);
  });
});
