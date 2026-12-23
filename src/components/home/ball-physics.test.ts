import { describe, expect, it } from "vitest";

import {
  aimAt,
  isResting,
  releaseSpeed,
  stepBall,
} from "@/components/home/ball-physics";
import type { Ball, Bench } from "@/components/home/ball-physics";

const FRAME = 1 / 120;
const bench: Bench = {
  floor: 600,
  radius: 20,
  tower: { bottom: 550, left: 860, right: 960, top: 60 },
  width: 1200,
};
const resting: Ball = {
  hasHit: false,
  turn: 0,
  vx: 0,
  vy: 0,
  x: 640,
  y: 580,
};

const play = (start: Ball, seconds: number) => {
  let ball = start;
  const hits: Ball[] = [];
  for (let time = 0; time < seconds; time += FRAME) {
    const step = stepBall(ball, bench, FRAME);
    ({ ball } = step);
    if (step.hit) {
      hits.push(ball);
    }
  }
  return { ball, hits };
};

describe("lacrosse ball", () => {
  it("hits the tower once near where a tap aims it, then settles", () => {
    const shot = { ...resting, ...aimAt(resting, { x: 910, y: 300 }) };
    const { ball, hits } = play(shot, 12);
    expect(hits).toHaveLength(1);
    expect(hits[0]?.y).toBeGreaterThan(200);
    expect(hits[0]?.y).toBeLessThan(400);
    expect(isResting(ball, bench)).toBe(true);
  });

  it("falls to the bench after landing on the roof", () => {
    const { ball, hits } = play({ ...resting, x: 910, y: 20 }, 12);
    expect(hits).toHaveLength(1);
    expect(isResting(ball, bench)).toBe(true);
  });

  it("stays on the bench however hard it is thrown", () => {
    let ball: Ball = { ...resting, vx: -2600, vy: -2600 };
    for (let frame = 0; frame < 2000; frame += 1) {
      ({ ball } = stepBall(ball, bench, FRAME));
      expect(ball.x).toBeGreaterThanOrEqual(bench.radius);
      expect(ball.x).toBeLessThanOrEqual(bench.width - bench.radius);
      expect(ball.y).toBeLessThanOrEqual(bench.floor - bench.radius);
    }
  });

  it("rolls past the foot of the tower without scoring", () => {
    expect(play({ ...resting, vx: 900 }, 4).hits).toHaveLength(0);
  });

  it("caps the release speed and survives a zero-length throw", () => {
    expect(releaseSpeed(9000, 0.01)).toBe(2600);
    expect(releaseSpeed(40, 0)).toBe(0);
  });
});
