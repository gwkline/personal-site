import { useEffect, useRef, useState } from "react";
import type { MouseEvent, PointerEvent } from "react";

const GRAVITY = 2600;
const BOUNCE = 0.62;
const FLOOR_FRICTION = 0.88;
const REST_SPEED = 70;
const MAX_SPEED = 3200;
const MAX_STEP_SECONDS = 0.032;
const SAMPLE_WINDOW_MS = 90;
const DRAG_THRESHOLD = 4;
const TOSS_LIFT = 950;
const TOSS_DRIFT = 420;
const REST_BEFORE_RETURN_MS = 1400;

interface Bounds {
  maxX: number;
  maxY: number;
  minX: number;
  minY: number;
}

interface Sample {
  time: number;
  x: number;
  y: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const STILLNESS_QUERY = "(prefers-reduced-motion: reduce)";

/** A lacrosse ball that rests in the sentence until it is thrown. It bounces
 * inside the nearest section, then rolls back shortly after it stops. */
export const LacrosseBall = () => {
  const ball = useRef<HTMLButtonElement>(null);
  const motion = useRef({
    bounds: { maxX: 0, maxY: 0, minX: 0, minY: 0 } as Bounds,
    frame: 0,
    grabX: 0,
    grabY: 0,
    held: false,
    moved: false,
    returnTimer: 0,
    samples: [] as Sample[],
    startX: 0,
    startY: 0,
    time: 0,
    vx: 0,
    vy: 0,
    x: 0,
    y: 0,
  });

  const paint = () => {
    const { x, y } = motion.current;
    if (ball.current) {
      ball.current.style.translate = `${x}px ${y}px`;
    }
  };

  const measure = () => {
    const home = ball.current?.parentElement?.getBoundingClientRect();
    const room = ball.current?.closest("section")?.getBoundingClientRect();
    if (home && room) {
      motion.current.bounds = {
        maxX: room.right - home.right,
        maxY: room.bottom - home.bottom,
        minX: room.left - home.left,
        minY: room.top - home.top,
      };
    }
  };

  const goHome = () => {
    const state = motion.current;
    cancelAnimationFrame(state.frame);
    window.clearTimeout(state.returnTimer);
    state.frame = 0;
    state.x = 0;
    state.y = 0;
    if (ball.current) {
      ball.current.dataset.homing = "";
    }
    paint();
  };

  const step = (now: number) => {
    const state = motion.current;
    const { bounds } = state;
    const seconds = Math.min((now - state.time) / 1000, MAX_STEP_SECONDS);
    state.time = now;
    state.vy += GRAVITY * seconds;
    state.x += state.vx * seconds;
    state.y += state.vy * seconds;
    if (state.x < bounds.minX || state.x > bounds.maxX) {
      state.x = clamp(state.x, bounds.minX, bounds.maxX);
      state.vx *= -BOUNCE;
    }
    if (state.y < bounds.minY) {
      state.y = bounds.minY;
      state.vy *= -BOUNCE;
    }
    if (state.y >= bounds.maxY) {
      state.y = bounds.maxY;
      state.vy *= -BOUNCE;
      state.vx *= FLOOR_FRICTION;
      if (Math.abs(state.vy) < REST_SPEED) {
        state.vy = 0;
      }
    }
    paint();
    const settled =
      state.y === bounds.maxY && state.vy === 0 && Math.abs(state.vx) < 1;
    if (settled) {
      // A ball left lying around would cover whatever it landed on.
      state.frame = 0;
      state.returnTimer = window.setTimeout(goHome, REST_BEFORE_RETURN_MS);
      return;
    }
    state.frame = requestAnimationFrame(step);
  };

  const launch = (vx: number, vy: number) => {
    const state = motion.current;
    state.vx = clamp(vx, -MAX_SPEED, MAX_SPEED);
    state.vy = clamp(vy, -MAX_SPEED, MAX_SPEED);
    state.time = performance.now();
    window.clearTimeout(state.returnTimer);
    cancelAnimationFrame(state.frame);
    state.frame = requestAnimationFrame(step);
  };

  /** A plain press: toss it if it is home, fetch it if it is not. */
  const tossOrFetch = () => {
    const { x, y } = motion.current;
    if (x !== 0 || y !== 0) {
      goHome();
      return;
    }
    measure();
    const side = Math.random() < 0.5 ? -1 : 1;
    launch(side * TOSS_DRIFT * (0.6 + Math.random()), -TOSS_LIFT);
  };

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    const state = motion.current;
    cancelAnimationFrame(state.frame);
    window.clearTimeout(state.returnTimer);
    state.frame = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
    delete event.currentTarget.dataset.homing;
    measure();
    state.held = true;
    state.moved = false;
    state.grabX = event.clientX - state.x;
    state.grabY = event.clientY - state.y;
    state.startX = state.x;
    state.startY = state.y;
    state.samples = [{ time: event.timeStamp, x: state.x, y: state.y }];
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const state = motion.current;
    if (!state.held) {
      return;
    }
    const { bounds } = state;
    const x = clamp(event.clientX - state.grabX, bounds.minX, bounds.maxX);
    const y = clamp(event.clientY - state.grabY, bounds.minY, bounds.maxY);
    if (Math.hypot(x - state.startX, y - state.startY) > DRAG_THRESHOLD) {
      state.moved = true;
    }
    state.x = x;
    state.y = y;
    state.samples = [
      ...state.samples.filter(
        (sample) => event.timeStamp - sample.time < SAMPLE_WINDOW_MS
      ),
      { time: event.timeStamp, x, y },
    ];
    paint();
  };

  const onPointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const state = motion.current;
    if (!state.held) {
      return;
    }
    state.held = false;
    if (!state.moved) {
      // A press that never becomes a click must not strand the ball.
      if (state.x !== 0 || state.y !== 0) {
        state.returnTimer = window.setTimeout(goHome, REST_BEFORE_RETURN_MS);
      }
      return;
    }
    const [oldest] = state.samples;
    const seconds = Math.max((event.timeStamp - oldest.time) / 1000, 0.016);
    launch((state.x - oldest.x) / seconds, (state.y - oldest.y) / seconds);
  };

  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    const dragged = event.detail > 0 && motion.current.moved;
    if (dragged) {
      return;
    }
    delete event.currentTarget.dataset.homing;
    tossOrFetch();
  };

  // The ball is only something to play with when motion is welcome.
  const [isStill, setIsStill] = useState(true);
  useEffect(() => {
    const state = motion.current;
    const query = window.matchMedia(STILLNESS_QUERY);
    const sync = () => {
      setIsStill(query.matches);
      if (query.matches) {
        window.clearTimeout(state.returnTimer);
        cancelAnimationFrame(state.frame);
        state.frame = 0;
        state.held = false;
        state.x = 0;
        state.y = 0;
        if (ball.current) {
          ball.current.style.translate = "";
        }
      }
    };
    sync();
    query.addEventListener("change", sync);
    return () => {
      query.removeEventListener("change", sync);
      window.clearTimeout(state.returnTimer);
      cancelAnimationFrame(state.frame);
    };
  }, []);

  if (isStill) {
    return (
      <span
        aria-hidden="true"
        className="mx-[0.12em] inline-block size-[0.42em] rounded-full bg-primary align-baseline ring-1 ring-foreground/15 ring-inset"
      />
    );
  }

  return (
    <span className="relative mx-[0.12em] inline-block size-[0.42em] align-baseline">
      <button
        aria-label="Throw the lacrosse ball"
        className="absolute inset-0 z-20 cursor-grab touch-none rounded-full bg-primary ring-1 ring-foreground/15 ring-inset outline-ring outline-offset-3 transition-[scale] duration-fast after:absolute after:-inset-3 hover:scale-110 focus-visible:outline-2 active:cursor-grabbing data-homing:transition-[translate,scale] data-homing:duration-slow data-homing:ease-glide"
        onClick={onClick}
        onPointerCancel={onPointerUp}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        ref={ball}
        type="button"
      />
    </span>
  );
};
