import { describe, expect, it } from "vitest";

import { EXPERIMENT_FIELDS } from "@/components/home/dither-field";
import {
  HOME_EXPERIMENTS,
  PLAYGROUND_EXPERIMENTS,
} from "@/components/home/experiments";

const titles = (items: typeof HOME_EXPERIMENTS) =>
  items.map(({ title }) => title);

describe("experiments", () => {
  it("leads Home with the strongest four", () => {
    expect(titles(HOME_EXPERIMENTS)).toStrictEqual([
      "Wallpaper Lab",
      "Homelab",
      "ts-pattern",
      "Depths",
    ]);
  });

  it("keeps the demoted experiments at the end of the Playground", () => {
    expect(titles(PLAYGROUND_EXPERIMENTS)).toStrictEqual([
      ...titles(HOME_EXPERIMENTS),
      "75 Hard",
      "Storybook",
    ]);
  });

  it("draws every experiment with densities inside the dither's range", () => {
    for (const { graphic } of PLAYGROUND_EXPERIMENTS) {
      let inked = 0;
      for (const time of [0, 0.7, 3.2, 11]) {
        for (let column = 0; column < 60; column += 1) {
          for (let row = 0; row < 30; row += 1) {
            const { accent, ink } = EXPERIMENT_FIELDS[graphic](
              (column / 60) * 2,
              row / 30,
              time,
              2
            );
            expect(Number.isFinite(ink + accent)).toBeTruthy();
            inked += ink > 0.2 ? 1 : 0;
          }
        }
      }
      expect(inked).toBeGreaterThan(0);
    }
  });
});
