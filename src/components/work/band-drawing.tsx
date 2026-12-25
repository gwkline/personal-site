import { useEffect, useMemo, useRef, useState } from "react";

import { BAYER_4 } from "@/lib/dither";
import { cn } from "@/lib/utils";

import { bandFields, bandLabels } from "./band-drawings";
import type { BandField } from "./band-drawings";

const BLOCK_CSS_PIXELS = 3;
const LEVELS = BAYER_4.length * BAYER_4.length;
const REVEAL_MS = 620;
const CONCEAL_MS = 260;
/** Where across its width the drawing starts and finishes coming up from
 * nothing, so it never sits behind the text it shares a band with. */
const FADE_FROM = 0;
const FADE_TO = 0.4;
/** How much of a drawing shows before its band is active. */
const REST = 0.3;
/** The grid the server-rendered resting drawing is resolved on; the canvas
 * replaces it at the real size once the page hydrates. */
const STILL_COLUMNS = 160;
const STILL_ROWS = 80;

const ease = (progress: number): number => 1 - (1 - progress) ** 2;

/** The resting drawing as one SVG path, so it is in the first frame. */
const getStillPath = (field: BandField): string => {
  const aspect = STILL_COLUMNS / STILL_ROWS;
  const level = ease(REST);
  const runs: string[] = [];
  for (let row = 0; row < STILL_ROWS; row += 1) {
    const cells = BAYER_4[row % BAYER_4.length];
    const v = (row + 0.5) / STILL_ROWS;
    let start = -1;
    for (let column = 0; column <= STILL_COLUMNS; column += 1) {
      const u = (column + 0.5) / STILL_COLUMNS;
      const threshold = (cells[column % cells.length] + 0.5) / LEVELS;
      const isOn =
        column < STILL_COLUMNS && field(u, v, aspect) * level > threshold;
      if (isOn && start < 0) {
        start = column;
      } else if (!isOn && start >= 0) {
        runs.push(`M${start} ${row}h${column - start}v1h${start - column}z`);
        start = -1;
      }
    }
  }
  return runs.join("");
};

const paint = (
  canvas: HTMLCanvasElement,
  field: BandField,
  progress: number,
  isBehindText: boolean
) => {
  const context = canvas.getContext("2d");
  const { height, width } = canvas;
  if (!(context && width && height)) {
    return;
  }
  const block = Math.max(
    1,
    Math.round(BLOCK_CSS_PIXELS * (window.devicePixelRatio || 1))
  );
  const columns = Math.ceil(width / block);
  const rows = Math.ceil(height / block);
  const aspect = width / height;
  context.clearRect(0, 0, width, height);
  if (progress <= 0) {
    return;
  }
  context.fillStyle = getComputedStyle(canvas).color;
  for (let row = 0; row < rows; row += 1) {
    const cells = BAYER_4[row % BAYER_4.length];
    const v = (row + 0.5) / rows;
    for (let column = 0; column < columns; column += 1) {
      const u = (column + 0.5) / columns;
      const fade = isBehindText
        ? Math.min(1, Math.max(0, (u - FADE_FROM) / (FADE_TO - FADE_FROM)))
        : 1;
      const threshold = (cells[column % cells.length] + 0.5) / LEVELS;
      if (field(u, v, aspect) * fade * progress > threshold) {
        context.fillRect(column * block, row * block, block, block);
      }
    }
  }
};

/**
 * A project's drawing, resolved in the site's ordered-dither material. It
 * comes up one matrix level at a time when its band is active, and on
 * touch screens when it scrolls into view.
 */
export const BandDrawing = ({
  className,
  isActive,
  showsAtRest = false,
  slug,
}: {
  className?: string;
  isActive: boolean;
  /** Keep a faint version up while the band is not active. */
  showsAtRest?: boolean;
  slug: string;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(isActive);
  const wakeRef = useRef<(() => void) | null>(null);
  const [isPainted, setIsPainted] = useState(false);
  const stillPath = useMemo(() => {
    const field = bandFields[slug];
    return showsAtRest && field ? getStillPath(field) : "";
  }, [showsAtRest, slug]);

  useEffect(() => {
    activeRef.current = isActive;
    wakeRef.current?.();
  }, [isActive]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const field = bandFields[slug];
    const frame = canvas?.parentElement;
    if (!(canvas && field && frame)) {
      return;
    }
    const isStill = window.matchMedia("(prefers-reduced-motion: reduce)");
    const isTouch = window.matchMedia("(hover: none)");
    const rest = showsAtRest ? REST : 0;
    let progress = rest;
    let isInView = false;
    let animationFrame = 0;
    let lastTime = 0;

    const getTarget = (): number =>
      activeRef.current || (isTouch.matches && isInView) ? 1 : rest;

    const draw = () => {
      const isBehindText = getComputedStyle(frame).position === "absolute";
      // Ease out, so the last matrix levels settle instead of snapping.
      paint(canvas, field, ease(progress), isBehindText);
      setIsPainted(canvas.width > 0);
    };

    const step = (time: number) => {
      const target = getTarget();
      const elapsed = lastTime ? time - lastTime : 0;
      lastTime = time;
      progress =
        target > progress
          ? Math.min(target, progress + elapsed / REVEAL_MS)
          : Math.max(target, progress - elapsed / CONCEAL_MS);
      draw();
      animationFrame = progress === target ? 0 : requestAnimationFrame(step);
    };

    const wake = () => {
      if (isStill.matches) {
        progress = getTarget();
        draw();
        return;
      }
      if (!animationFrame && progress !== getTarget()) {
        lastTime = 0;
        animationFrame = requestAnimationFrame(step);
      }
    };
    wakeRef.current = wake;

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      const { height, width } = frame.getBoundingClientRect();
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      draw();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(frame);
    const viewObserver = new IntersectionObserver(
      ([entry]) => {
        isInView = entry?.isIntersecting ?? false;
        wake();
      },
      { threshold: 0.35 }
    );
    viewObserver.observe(frame);
    const themeObserver = new MutationObserver(draw);
    themeObserver.observe(document.documentElement, {
      attributeFilter: ["class"],
    });
    wake();

    return () => {
      cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      themeObserver.disconnect();
      wakeRef.current = null;
    };
  }, [showsAtRest, slug]);

  return (
    <span
      aria-hidden="true"
      className={cn("pointer-events-none relative", className)}
    >
      <canvas
        className="block size-full text-(--tone) opacity-70 dark:opacity-100"
        ref={canvasRef}
      />
      {stillPath && !isPainted ? (
        <svg
          className="absolute inset-0 size-full text-(--tone) opacity-70 dark:opacity-100"
          preserveAspectRatio="none"
          shapeRendering="crispEdges"
          viewBox={`0 0 ${STILL_COLUMNS} ${STILL_ROWS}`}
        >
          <path d={stillPath} fill="currentColor" />
        </svg>
      ) : null}
      {bandLabels[slug]?.map((label) => (
        <span
          className="absolute -translate-y-1/2 whitespace-nowrap font-mono text-muted-foreground text-xs transition-colors duration-base group-hover/band:text-(--tone-ink) group-focus-visible/band:text-(--tone-ink)"
          key={label.text}
          style={{
            right: `${(1 - label.end) * 100}%`,
            top: `${label.middle * 100}%`,
          }}
        >
          {label.text}
        </span>
      ))}
    </span>
  );
};
