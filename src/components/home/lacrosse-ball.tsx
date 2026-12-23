import { useEffect, useRef } from "react";
import type { PointerEvent, RefObject } from "react";

import {
  aimAt,
  isResting,
  releaseSpeed,
  stepBall,
} from "@/components/home/ball-physics";
import type { Ball, Bench } from "@/components/home/ball-physics";
import type { TowerHandle } from "@/components/home/commit-tower";

const RADIUS = 22;
/** Where the ball waits, in from the tower canvas's left edge. */
const HOME_INSET = 44;
const DROP_HEIGHT = 260;
const MAX_FRAME_SECONDS = 1 / 30;
const STEPS_PER_FRAME = 4;
/** Only the last moments of a drag decide the throw. */
const THROW_WINDOW_MS = 90;
const DRAG_THRESHOLD = 6;
/** The drawn tower's extent, as shares of its canvas height. */
const TOWER_FACE = { bottom: 0.88, halfWidth: 0.12, top: 0.1 };

const prefersStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const AT_REST: Ball = { hasHit: false, turn: 0, vx: 0, vy: 0, x: 0, y: 0 };

interface Sample {
  time: number;
  x: number;
  y: number;
}

/**
 * A lacrosse ball to throw at the tower: drag and let go, or press it for a
 * shot at a random day. The day it hits lights up.
 */
export const LacrosseBall = ({
  benchRef,
  onHit,
  towerBoxRef,
  towerRef,
}: {
  benchRef: RefObject<HTMLElement | null>;
  onHit: (day: number) => void;
  towerBoxRef: RefObject<HTMLElement | null>;
  towerRef: RefObject<TowerHandle | null>;
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const spinRef = useRef<SVGGElement>(null);
  const ball = useRef<Ball>(AT_REST);
  const frame = useRef(0);
  const samples = useRef<Sample[]>([]);
  const grab = useRef<{ moved: boolean; x: number; y: number } | null>(null);
  const wasDragged = useRef(false);

  const measure = () => {
    const stage = benchRef.current?.getBoundingClientRect();
    const box = towerBoxRef.current?.getBoundingClientRect();
    if (!(stage && box)) {
      return null;
    }
    const left = box.left - stage.left;
    const top = box.top - stage.top;
    const centre = left + box.width / 2;
    const bench: Bench = {
      floor: top + box.height,
      radius: RADIUS,
      tower: {
        bottom: top + box.height * TOWER_FACE.bottom,
        left: centre - box.height * TOWER_FACE.halfWidth,
        right: centre + box.height * TOWER_FACE.halfWidth,
        top: top + box.height * TOWER_FACE.top,
      },
      width: stage.width,
    };
    return { bench, left, stage, top };
  };

  const place = (next: Ball) => {
    ball.current = next;
    if (buttonRef.current) {
      buttonRef.current.style.transform = `translate(${(next.x - RADIUS).toFixed(1)}px, ${(next.y - RADIUS).toFixed(1)}px)`;
    }
    spinRef.current?.setAttribute(
      "transform",
      `rotate(${next.turn.toFixed(1)})`
    );
  };

  const strike = (point: { x: number; y: number }, direction: number) => {
    const layout = measure();
    const day = layout
      ? towerRef.current?.strike(
          point.x - layout.left,
          point.y - layout.top,
          direction
        )
      : null;
    if (typeof day === "number") {
      onHit(day);
    }
  };

  const roll = () => {
    window.cancelAnimationFrame(frame.current);
    const bench = measure()?.bench;
    if (!bench) {
      return;
    }
    // The first frame's timestamp can predate this call, so it sets the clock.
    let last: number | null = null;
    const advance = (now: number) => {
      const seconds =
        Math.min((now - (last ?? now)) / 1000, MAX_FRAME_SECONDS) /
        STEPS_PER_FRAME;
      last = now;
      let next = ball.current;
      for (let step = 0; step < STEPS_PER_FRAME; step += 1) {
        const direction = Math.sign(next.vx) || 1;
        const result = stepBall(next, bench, seconds);
        next = result.ball;
        if (result.hit) {
          strike(next, direction);
        }
      }
      place(next);
      if (!isResting(next, bench)) {
        frame.current = window.requestAnimationFrame(advance);
      }
    };
    frame.current = window.requestAnimationFrame(advance);
  };

  useEffect(() => {
    const stage = benchRef.current;
    const button = buttonRef.current;
    if (!(stage && button)) {
      return;
    }
    let hasArrived = false;
    const settle = () => {
      const layout = measure();
      if (!layout || grab.current) {
        return;
      }
      window.cancelAnimationFrame(frame.current);
      const floor = layout.bench.floor - RADIUS;
      place({ ...AT_REST, x: layout.left + HOME_INSET, y: floor });
      button.style.opacity = "1";
      if (!(hasArrived || prefersStill())) {
        place({ ...ball.current, vx: -30, y: floor - DROP_HEIGHT });
        roll();
      }
      hasArrived = true;
    };
    const observer = new ResizeObserver(settle);
    observer.observe(stage);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame.current);
    };
    // Everything `settle` reads lives in refs.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [benchRef]);

  const shoot = () => {
    if (wasDragged.current) {
      wasDragged.current = false;
      return;
    }
    const bench = measure()?.bench;
    if (!bench) {
      return;
    }
    const { bottom, left, right, top } = bench.tower;
    const target = {
      x: left + Math.random() * (right - left),
      y: top + Math.random() * (bottom - top) * 0.8,
    };
    if (prefersStill()) {
      strike(target, 1);
      return;
    }
    place({
      ...ball.current,
      hasHit: false,
      ...aimAt(ball.current, target),
    });
    roll();
  };

  const drag = (event: PointerEvent<HTMLButtonElement>) => {
    const held = grab.current;
    const layout = held ? measure() : null;
    if (!(held && layout)) {
      return;
    }
    const x = event.clientX - layout.stage.left;
    const y = event.clientY - layout.stage.top;
    held.moved ||= Math.hypot(x - held.x, y - held.y) > DRAG_THRESHOLD;
    if (!held.moved) {
      return;
    }
    samples.current.push({ time: event.timeStamp, x, y });
    place({
      ...ball.current,
      hasHit: false,
      vx: 0,
      vy: 0,
      x: Math.min(layout.bench.width - RADIUS, Math.max(RADIUS, x)),
      y: Math.min(layout.bench.floor - RADIUS, Math.max(RADIUS, y)),
    });
  };

  const release = (event: PointerEvent<HTMLButtonElement>) => {
    const held = grab.current;
    grab.current = null;
    if (!held) {
      return;
    }
    wasDragged.current = held.moved && event.type === "pointerup";
    const bench = measure()?.bench;
    if (bench && prefersStill()) {
      place({ ...ball.current, vx: 0, vy: 0, y: bench.floor - RADIUS });
      return;
    }
    if (held.moved) {
      const recent = samples.current.filter(
        ({ time }) => event.timeStamp - time < THROW_WINDOW_MS
      );
      // On a slow frame rate one sample can be all the window holds.
      const first = recent.length === 1 ? samples.current.at(-2) : recent.at(0);
      const last = recent.at(-1);
      if (first && last) {
        const seconds = (last.time - first.time) / 1000;
        ball.current = {
          ...ball.current,
          vx: releaseSpeed(last.x - first.x, seconds),
          vy: releaseSpeed(last.y - first.y, seconds),
        };
      }
    }
    roll();
  };

  return (
    <button
      aria-label="Throw the lacrosse ball at the commit tower"
      className="group/ball absolute top-0 left-0 z-20 size-11 cursor-grab touch-none select-none rounded-full opacity-0 outline-ring outline-offset-2 focus-visible:outline-2 active:cursor-grabbing"
      onClick={shoot}
      onPointerCancel={release}
      onPointerDown={(event) => {
        const layout = measure();
        if (!layout || event.button !== 0) {
          return;
        }
        window.cancelAnimationFrame(frame.current);
        event.currentTarget.setPointerCapture(event.pointerId);
        const x = event.clientX - layout.stage.left;
        const y = event.clientY - layout.stage.top;
        samples.current = [{ time: event.timeStamp, x, y }];
        wasDragged.current = false;
        grab.current = { moved: false, x, y };
      }}
      onPointerMove={drag}
      onPointerUp={release}
      ref={buttonRef}
      type="button"
    >
      <svg
        aria-hidden="true"
        className="size-full transition-[scale] duration-fast group-hover/ball:scale-110 group-active/ball:scale-95"
        viewBox="-22 -22 44 44"
      >
        <circle className="fill-primary" r="21" />
        <g ref={spinRef}>
          <path
            className="fill-none stroke-primary-foreground/45"
            d="M-15-14Q0-5 15-14M-15 14Q0 5 15 14"
            strokeWidth="1.5"
          />
          <text
            className="fill-primary-foreground font-semibold text-nano"
            dominantBaseline="central"
            textAnchor="middle"
          >
            CUSE
          </text>
        </g>
        <path
          className="fill-none stroke-background/50"
          d="M-14-9A17 17 0 0 1-3-16"
          strokeLinecap="round"
          strokeWidth="2.5"
        />
      </svg>
    </button>
  );
};
