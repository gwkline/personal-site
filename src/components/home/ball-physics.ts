/** Distances are CSS pixels inside the workbench; time is seconds. */
export interface Ball {
  /** Already touching the tower, so one throw counts as one hit. */
  isInTower: boolean;
  /** Degrees. */
  turn: number;
  vx: number;
  vy: number;
  x: number;
  y: number;
}

export interface Box {
  bottom: number;
  left: number;
  right: number;
  top: number;
}

export interface Bench {
  floor: number;
  radius: number;
  tower: Box;
  width: number;
}

const GRAVITY = 2400;
const FLOOR_BOUNCE = 0.62;
const WALL_BOUNCE = 0.7;
const TOWER_BOUNCE = 0.45;
/** Upward kick off the tower, so a hit reads as a hit. */
const TOWER_POP = 260;
/** Share of rolling speed left after one second. */
const ROLL_KEPT = 0.25;
const REST_SPEED = 12;
/** Slower than this off the floor, the ball stops bouncing and rolls. */
const REST_BOUNCE = 90;
const MAX_SPEED = 2600;
const SHOT_SECONDS = 0.5;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const isInside = ({ x, y }: Ball, box: Box) =>
  x > box.left && x < box.right && y > box.top && y < box.bottom;

export const isResting = (ball: Ball, bench: Bench) =>
  ball.vx === 0 && ball.vy === 0 && ball.y >= bench.floor - bench.radius;

/** Moves the ball by one frame. `hit` is true on the frame it meets the tower. */
export const stepBall = (
  ball: Ball,
  bench: Bench,
  seconds: number
): { ball: Ball; hit: boolean } => {
  const rest = bench.floor - bench.radius;
  const next = { ...ball };
  next.vy += GRAVITY * seconds;
  next.x += next.vx * seconds;
  next.y += next.vy * seconds;

  const right = bench.width - bench.radius;
  if (next.x < bench.radius || next.x > right) {
    next.x = clamp(next.x, bench.radius, right);
    next.vx *= -WALL_BOUNCE;
  }
  if (next.y >= rest && next.vy >= 0) {
    next.y = rest;
    next.vy = next.vy > REST_BOUNCE ? -next.vy * FLOOR_BOUNCE : 0;
    next.vx *= ROLL_KEPT ** seconds;
    if (next.vy === 0 && Math.abs(next.vx) < REST_SPEED) {
      next.vx = 0;
    }
  }

  const isRolling = next.y === rest && next.vy === 0;
  const isTouching = isInside(next, bench.tower) && !isRolling;
  const hit = isTouching && !ball.isInTower;
  if (hit) {
    next.vx *= -TOWER_BOUNCE;
    next.vy = -TOWER_POP;
  }
  next.isInTower = isTouching;
  next.turn += ((next.x - ball.x) / bench.radius) * (180 / Math.PI);
  return { ball: next, hit };
};

/** The throw that carries the ball to a point, for a tap or the keyboard. */
export const aimAt = (
  ball: Ball,
  target: { x: number; y: number }
): Pick<Ball, "vx" | "vy"> => ({
  vx: (target.x - ball.x) / SHOT_SECONDS,
  vy: (target.y - ball.y) / SHOT_SECONDS - (GRAVITY * SHOT_SECONDS) / 2,
});

/** A hand's speed at release, kept slow enough to watch. */
export const releaseSpeed = (distance: number, seconds: number) =>
  seconds > 0 ? clamp(distance / seconds, -MAX_SPEED, MAX_SPEED) : 0;
