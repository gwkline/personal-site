import type { TowerHandle } from "@/components/home/commit-tower";
import {
  DARK_PALETTE,
  LIGHT_PALETTE,
} from "@/components/home/commit-tower-shader";
import type { TowerPalette } from "@/components/home/commit-tower-shader";
import { BAYER_4 } from "@/lib/dither";

/** Ball radius in CSS pixels; the sprite is `SPRITE_BLOCKS` dither blocks wide. */
export const BALL_RADIUS = 16;
export const SPRITE_BLOCKS = 16;
const BLOCK = (BALL_RADIUS * 2) / SPRITE_BLOCKS;

const GRAVITY = 2600;
const BOUNCE = 0.58;
const TOWER_BOUNCE = 0.5;
const FLOOR_FRICTION = 0.86;
const REST_SPEED = 70;
const MAX_SPEED = 3200;
const MAX_STEP_SECONDS = 0.032;
const SAMPLE_WINDOW_MS = 90;
const DRAG_THRESHOLD = 4;
const TOSS_LIFT = 1150;
const TOSS_DRIFT = 520;
const STRIKE_SPEED = 160;
const TEXT_CLEARANCE = 12;
const TRAIL_MS = 420;
const TRAIL_SPEED = 240;
const ROLL_HOME_EASING = 0.08;
const HOME_REACH = 4.15;
const BYTE = 255;
const TONES = 4;
const LEVELS = BAYER_4.length * BAYER_4.length;
const STILLNESS_QUERY = "(prefers-reduced-motion: reduce)";

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const wrap = (value: number) =>
  ((value % BAYER_4.length) + BAYER_4.length) % BAYER_4.length;

const threshold = (x: number, y: number) =>
  ((BAYER_4[wrap(y)]?.[wrap(x)] ?? 0) + 0.5) / LEVELS;

const currentPalette = () =>
  document.documentElement.classList.contains("dark")
    ? DARK_PALETTE
    : LIGHT_PALETTE;

const css = (ramp: readonly number[], tone: number, alpha = 1) => {
  const [r = 0, g = 0, b = 0] = ramp.slice(tone * 3, tone * 3 + 3);
  return `rgb(${Math.round(r * BYTE)} ${Math.round(g * BYTE)} ${Math.round(b * BYTE)} / ${alpha})`;
};

/** A lit sphere with one moulding seam, in the tower's lit-day ramp. */
const paintSprite = (
  context: CanvasRenderingContext2D,
  palette: TowerPalette,
  roll: number
) => {
  const image = context.createImageData(SPRITE_BLOCKS, SPRITE_BLOCKS);
  const half = SPRITE_BLOCKS / 2;
  const cos = Math.cos(roll);
  const sin = Math.sin(roll);
  for (let y = 0; y < SPRITE_BLOCKS; y += 1) {
    for (let x = 0; x < SPRITE_BLOCKS; x += 1) {
      const nx = (x + 0.5) / half - 1;
      const ny = (y + 0.5) / half - 1;
      const edge = nx * nx + ny * ny;
      if (edge > 1) {
        continue;
      }
      const nz = Math.sqrt(1 - edge);
      let shade = 0.14 + 0.9 * Math.max(0, -0.5 * nx - 0.62 * ny + 0.6 * nz);
      const rx = nx * cos + ny * sin;
      const ry = ny * cos - nx * sin;
      if (Math.abs(rx * 0.2 + ry * 0.9 + nz * 0.39) < 0.11) {
        shade -= 0.36;
      }
      const scaled = clamp(shade, 0, 0.999) * (TONES - 1);
      const tone = Math.min(
        TONES - 1,
        Math.floor(scaled) + (scaled % 1 > threshold(x, y) ? 1 : 0)
      );
      const at = (y * SPRITE_BLOCKS + x) * 4;
      image.data[at] = (palette.warm[tone * 3] ?? 0) * BYTE;
      image.data[at + 1] = (palette.warm[tone * 3 + 1] ?? 0) * BYTE;
      image.data[at + 2] = (palette.warm[tone * 3 + 2] ?? 0) * BYTE;
      image.data[at + 3] = BYTE;
    }
  }
  context.putImageData(image, 0, 0);
};

interface Sample {
  time: number;
  x: number;
  y: number;
}

/**
 * Drives the lacrosse ball: it lies on the tower's ground until thrown,
 * bounces off the section and the tower (jolting the day it hits), and rolls
 * home if it would stop over text. `overlay` takes its shadow and its trail.
 */
export const startBall = (
  ball: HTMLButtonElement,
  sprite: HTMLCanvasElement,
  overlay: HTMLCanvasElement,
  tower: { current: TowerHandle | null }
) => {
  const room = overlay.parentElement;
  const spriteContext = sprite.getContext("2d");
  const overlayContext = overlay.getContext("2d");
  if (!(room && spriteContext && overlayContext)) {
    return () => {
      // Nothing was started.
    };
  }
  const motionQuery = window.matchMedia(STILLNESS_QUERY);
  const state = {
    frame: 0,
    grabX: 0,
    grabY: 0,
    held: false,
    homing: false,
    moved: false,
    placed: false,
    rebound: false,
    resting: true,
    roll: 0,
    samples: [] as Sample[],
    startX: 0,
    startY: 0,
    time: 0,
    trail: [] as Sample[],
    vx: 0,
    vy: 0,
    x: 0,
    y: 0,
  };
  let height = 1;
  let width = 1;

  const geometry = () => {
    const place = tower.current?.geometry();
    return place && place.unit > 1 ? place : null;
  };

  const home = () => {
    const place = geometry();
    if (!place) {
      return null;
    }
    return {
      x: clamp(
        place.centerX - HOME_REACH * place.unit,
        BALL_RADIUS + 4,
        width - BALL_RADIUS - 4
      ),
      y: place.floorY - BALL_RADIUS,
    };
  };

  const paintOverlay = (now: number) => {
    overlayContext.clearRect(0, 0, overlay.width, overlay.height);
    const place = geometry();
    if (!(place && state.placed)) {
      return;
    }
    const colors = currentPalette();
    // The shadow thins and narrows as the ball leaves the ground.
    const lift = clamp((place.floorY - BALL_RADIUS - state.y) / 420, 0, 1);
    const reach = BALL_RADIUS * (1.15 - 0.5 * lift);
    overlayContext.fillStyle = css(colors.cool, colors.isDark ? 1 : 2);
    const floor = Math.round(place.floorY / BLOCK);
    const centre = state.x / BLOCK;
    for (let y = -2; y <= 2; y += 1) {
      for (let x = -Math.ceil(reach / BLOCK); x <= reach / BLOCK; x += 1) {
        const gap = Math.hypot((x * BLOCK) / reach, y / 2.5);
        const column = Math.round(centre) + x;
        if (
          gap < 1 &&
          (1 - gap) * (0.95 - 0.6 * lift) > threshold(column, floor + y)
        ) {
          overlayContext.fillRect(column, floor + y, 1, 1);
        }
      }
    }
    overlayContext.fillStyle = css(colors.warm, 2);
    for (const sample of state.trail) {
      const age = (now - sample.time) / TRAIL_MS;
      if (age >= 1) {
        continue;
      }
      const fade = (1 - age) ** 1.6;
      const size = (BALL_RADIUS * (0.35 + 0.5 * fade)) / BLOCK;
      const left = Math.round(sample.x / BLOCK);
      const top = Math.round(sample.y / BLOCK);
      for (let y = -Math.ceil(size); y <= size; y += 1) {
        for (let x = -Math.ceil(size); x <= size; x += 1) {
          if (
            Math.hypot(x, y) <= size &&
            fade * 0.42 > threshold(left + x, top + y)
          ) {
            overlayContext.fillRect(left + x, top + y, 1, 1);
          }
        }
      }
    }
  };

  const paint = (now = performance.now()) => {
    ball.style.translate = `${(state.x - BALL_RADIUS).toFixed(1)}px ${(state.y - BALL_RADIUS).toFixed(1)}px`;
    ball.style.opacity = state.placed ? "1" : "0";
    // Under reduced motion the ball is part of the picture, not a control.
    ball.inert = !state.placed || motionQuery.matches;
    paintSprite(spriteContext, currentPalette(), state.roll);
    paintOverlay(now);
  };

  const rest = () => {
    cancelAnimationFrame(state.frame);
    state.frame = 0;
    state.resting = true;
    state.homing = false;
    state.trail = [];
    paint();
  };

  const goHome = () => {
    const spot = home();
    if (!spot) {
      state.placed = false;
      paint();
      return;
    }
    state.placed = true;
    state.x = spot.x;
    state.y = spot.y;
    state.vx = 0;
    state.vy = 0;
    rest();
  };

  const coversText = () => {
    const bounds = room.getBoundingClientRect();
    const left = bounds.left + state.x - BALL_RADIUS;
    const top = bounds.top + state.y - BALL_RADIUS;
    for (const element of room.querySelectorAll("[data-ball-avoid]")) {
      const box = element.getBoundingClientRect();
      const isApart =
        box.right < left ||
        box.left > left + BALL_RADIUS * 2 ||
        box.bottom < top ||
        box.top > top + BALL_RADIUS * 2;
      if (!isApart) {
        return true;
      }
    }
    return false;
  };

  /** Bounces off the tower's silhouette, jolting the day a hard hit lands on. */
  const hitTower = () => {
    const place = geometry();
    if (!place) {
      return;
    }
    const half = place.halfWidth * 0.82;
    const nearX = clamp(state.x, place.centerX - half, place.centerX + half);
    const nearY = clamp(state.y, place.topY, place.floorY);
    const gapX = state.x - nearX;
    const gapY = state.y - nearY;
    const gap = Math.hypot(gapX, gapY);
    if (gap >= BALL_RADIUS) {
      return;
    }
    const isInside = gap === 0;
    const side = state.x < place.centerX ? -1 : 1;
    const normalX = isInside ? side : gapX / gap;
    const normalY = isInside ? 0 : gapY / gap;
    const push = isInside
      ? half - Math.abs(state.x - place.centerX) + BALL_RADIUS
      : BALL_RADIUS - gap;
    state.x += normalX * push;
    state.y += normalY * push;
    const into = state.vx * normalX + state.vy * normalY;
    if (into >= 0) {
      return;
    }
    state.vx -= (1 + TOWER_BOUNCE) * into * normalX;
    state.vy -= (1 + TOWER_BOUNCE) * into * normalY;
    // The roof sheds the ball instead of letting it settle up there.
    if (normalY < -0.7) {
      state.vx += side * 180;
    }
    state.rebound = true;
    if (-into > STRIKE_SPEED) {
      tower.current?.strike(nearX, nearY);
    }
  };

  /** Coming back off the tower, the ball turns at the copy's edge, not over it. */
  const clearText = (from: number) => {
    if (!state.rebound || state.vx >= 0) {
      return;
    }
    const bounds = room.getBoundingClientRect();
    for (const element of room.querySelectorAll("[data-ball-avoid]")) {
      const box = element.getBoundingClientRect();
      const edge = box.right - bounds.left + BALL_RADIUS + TEXT_CLEARANCE;
      const y = state.y + bounds.top;
      const isLevel = y > box.top - BALL_RADIUS && y < box.bottom + BALL_RADIUS;
      if (isLevel && from >= edge && state.x < edge) {
        state.x = edge;
        state.vx *= -BOUNCE;
        return;
      }
    }
  };

  const step = (now: number) => {
    const seconds = Math.min((now - state.time) / 1000, MAX_STEP_SECONDS);
    state.time = now;
    const floor = (geometry()?.floorY ?? height) - BALL_RADIUS;
    if (state.homing) {
      const spot = home();
      const target = spot?.x ?? state.x;
      const travel = (target - state.x) * ROLL_HOME_EASING;
      state.x += travel;
      state.y = floor;
      state.roll += travel / BALL_RADIUS;
      if (Math.abs(target - state.x) < 0.5) {
        goHome();
        return;
      }
      paint(now);
      state.frame = requestAnimationFrame(step);
      return;
    }
    state.vy += GRAVITY * seconds;
    const travel = state.vx * seconds;
    const from = state.x;
    state.x += travel;
    state.y += state.vy * seconds;
    state.roll += travel / BALL_RADIUS;
    if (state.x < BALL_RADIUS + 4 || state.x > width - BALL_RADIUS - 4) {
      state.x = clamp(state.x, BALL_RADIUS + 4, width - BALL_RADIUS - 4);
      state.vx *= -BOUNCE;
    }
    if (state.y < BALL_RADIUS) {
      state.y = BALL_RADIUS;
      state.vy *= -BOUNCE;
    }
    hitTower();
    clearText(from);
    if (state.y >= floor) {
      state.y = floor;
      state.vy *= -BOUNCE;
      state.vx *= FLOOR_FRICTION;
      if (Math.abs(state.vy) < REST_SPEED) {
        state.vy = 0;
      }
    }
    if (Math.hypot(state.vx, state.vy) > TRAIL_SPEED) {
      state.trail.push({ time: now, x: state.x, y: state.y });
    }
    state.trail = state.trail.filter((sample) => now - sample.time < TRAIL_MS);
    const isSettled =
      state.y === floor && state.vy === 0 && Math.abs(state.vx) < 6;
    if (isSettled && state.trail.length === 0) {
      if (coversText()) {
        state.homing = true;
      } else {
        rest();
        return;
      }
    }
    paint(now);
    state.frame = requestAnimationFrame(step);
  };

  const launch = (vx: number, vy: number) => {
    state.vx = clamp(vx, -MAX_SPEED, MAX_SPEED);
    state.vy = clamp(vy, -MAX_SPEED, MAX_SPEED);
    state.time = performance.now();
    state.resting = false;
    state.rebound = false;
    state.homing = false;
    cancelAnimationFrame(state.frame);
    state.frame = requestAnimationFrame(step);
  };

  const onPointerDown = (event: PointerEvent) => {
    cancelAnimationFrame(state.frame);
    state.frame = 0;
    ball.setPointerCapture(event.pointerId);
    state.held = true;
    state.homing = false;
    state.moved = false;
    state.grabX = event.clientX - state.x;
    state.grabY = event.clientY - state.y;
    state.startX = state.x;
    state.startY = state.y;
    state.samples = [{ time: event.timeStamp, x: state.x, y: state.y }];
  };

  const onPointerMove = (event: PointerEvent) => {
    if (!state.held) {
      return;
    }
    const floor = (geometry()?.floorY ?? height) - BALL_RADIUS;
    const x = clamp(
      event.clientX - state.grabX,
      BALL_RADIUS,
      width - BALL_RADIUS
    );
    const y = clamp(event.clientY - state.grabY, BALL_RADIUS, floor);
    if (Math.hypot(x - state.startX, y - state.startY) > DRAG_THRESHOLD) {
      state.moved = true;
    }
    state.roll += (x - state.x) / BALL_RADIUS;
    state.x = x;
    state.y = y;
    const recent = state.samples.filter(
      (sample) => event.timeStamp - sample.time < SAMPLE_WINDOW_MS
    );
    // After a pause, or a frame slow enough to swallow the whole swing, the
    // last sample is stale: its place still counts, its age does not.
    const stale = state.samples.at(-1);
    const anchor = stale && {
      ...stale,
      time: event.timeStamp - SAMPLE_WINDOW_MS,
    };
    state.samples = [
      ...(recent.length > 0 || !anchor ? recent : [anchor]),
      { time: event.timeStamp, x, y },
    ];
    paint();
  };

  const onPointerUp = (event: PointerEvent) => {
    if (!state.held) {
      return;
    }
    state.held = false;
    if (!state.moved) {
      return;
    }
    const [oldest] = state.samples;
    const seconds = Math.max(
      (event.timeStamp - (oldest?.time ?? 0)) / 1000,
      0.016
    );
    launch(
      (state.x - (oldest?.x ?? state.x)) / seconds,
      (state.y - (oldest?.y ?? state.y)) / seconds
    );
  };

  /** A plain press lobs it at the tower. */
  const onClick = (event: MouseEvent) => {
    const isDrag = event.detail > 0 && state.moved;
    const place = geometry();
    if (isDrag || !place) {
      return;
    }
    const side = state.x < place.centerX ? 1 : -1;
    launch(side * TOSS_DRIFT * (0.8 + Math.random() * 0.5), -TOSS_LIFT);
  };

  const resize = () => {
    const bounds = room.getBoundingClientRect();
    width = Math.max(1, Math.round(bounds.width));
    height = Math.max(1, Math.round(bounds.height));
    overlay.width = Math.ceil(width / BLOCK);
    overlay.height = Math.ceil(height / BLOCK);
    if (state.resting && !state.held) {
      goHome();
    }
  };

  const syncMotion = () => {
    if (motionQuery.matches) {
      state.held = false;
      goHome();
    }
    paint();
  };

  // The tower appears once its data loads, and moves when the layout does.
  const settle = window.setInterval(() => {
    const spot = home();
    const hasMoved =
      spot &&
      (Math.abs(spot.x - state.x) > 1 || Math.abs(spot.y - state.y) > 1);
    if (state.resting && !state.held && (!state.placed || hasMoved)) {
      if (state.placed && spot && !coversText() && state.y === spot.y) {
        return;
      }
      goHome();
    }
  }, 400);

  const themeObserver = new MutationObserver(() => {
    if (state.resting) {
      paint();
    }
  });
  themeObserver.observe(document.documentElement, {
    attributeFilter: ["class"],
  });
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(room);
  ball.addEventListener("pointerdown", onPointerDown);
  ball.addEventListener("pointermove", onPointerMove);
  ball.addEventListener("pointerup", onPointerUp);
  ball.addEventListener("pointercancel", onPointerUp);
  ball.addEventListener("click", onClick);
  motionQuery.addEventListener("change", syncMotion);
  syncMotion();

  return () => {
    cancelAnimationFrame(state.frame);
    window.clearInterval(settle);
    themeObserver.disconnect();
    resizeObserver.disconnect();
    ball.removeEventListener("pointerdown", onPointerDown);
    ball.removeEventListener("pointermove", onPointerMove);
    ball.removeEventListener("pointerup", onPointerUp);
    ball.removeEventListener("pointercancel", onPointerUp);
    ball.removeEventListener("click", onClick);
    motionQuery.removeEventListener("change", syncMotion);
  };
};
