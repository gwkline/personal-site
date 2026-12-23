import { useEffect, useImperativeHandle, useRef } from "react";
import type { Ref } from "react";

import {
  DITHER_FRAGMENT_SHADER,
  FIELD_FRAGMENT_SHADER,
  TOWER_CAMERA,
  VERTEX_SHADER,
} from "@/components/home/commit-tower-shader";
import {
  blockDepth,
  formatCount,
  formatDay,
  referenceCount,
  TOWER_LEVELS as LEVELS,
  TOWER_SEGMENTS as SEGMENTS,
} from "@/lib/commit-tower";
import type { TowerDay } from "@/lib/commit-tower";
import { cn } from "@/lib/utils";

const BLOCK_CSS_PIXELS = 2;
const BUILD_SECONDS = 3.4;
const TAU = Math.PI * 2;
/** How far off centre the lit day rests, toward its label. */
const REST_OFFSET = 0.5;
const TURN_EASING = 0.1;
const POP_EASING = 0.14;
const ORBIT_EASING = 0.06;
const ORBIT_RANGE = 0.5;
const SWAY_RANGE = 0.12;
const SWAY_SPEED = 0.35;
/** Where on the lit block, out from the tower's axis, its label attaches. */
const LABEL_REACH = 0.35;
const BYTE = 255;
/** How hard a thrown ball turns the tower, and how fast that dies away. */
const STRIKE_SPIN = 0.3;
const STRIKE_DECAY = 0.9;

export interface TowerHandle {
  /**
   * Knocks the tower round at a point on its canvas, in CSS pixels, and says
   * which day was hit. `null` when no tower is drawn.
   */
  strike: (x: number, y: number, direction: number) => number | null;
}

interface TowerPalette {
  /** Four tones, shadow to lit, as flat sRGB triples. */
  cool: number[];
  /** Premultiplied RGBA of one ground dot. */
  ground: number[];
  isDark: boolean;
  /** The same four tones for the lit day. */
  warm: number[];
}

const DARK_PALETTE: TowerPalette = {
  cool: [0.075, 0.09, 0.13, 0.2, 0.25, 0.36, 0.45, 0.54, 0.7, 0.9, 0.92, 0.95],
  ground: [0.2, 0.22, 0.26, 1],
  isDark: true,
  warm: [0.16, 0.08, 0.05, 0.55, 0.25, 0.1, 1, 0.56, 0.24, 1, 0.86, 0.72],
};
const LIGHT_PALETTE: TowerPalette = {
  cool: [0.15, 0.18, 0.27, 0.38, 0.45, 0.6, 0.67, 0.73, 0.83, 0.88, 0.9, 0.94],
  ground: [0.78, 0.8, 0.84, 1],
  isDark: false,
  warm: [0.36, 0.15, 0.06, 0.74, 0.31, 0.1, 0.96, 0.4, 0.08, 0.99, 0.78, 0.6],
};

/** The camera angle that looks straight at a day's column of the tower. */
const angleFacing = (index: number) =>
  Math.PI / 2 -
  (((index % SEGMENTS) + 0.5) / SEGMENTS) * TAU +
  Math.PI +
  REST_OFFSET;

/** The signed shortest way round from one angle to another. */
const shortestTurn = (from: number, to: number) => {
  const turn = (to - from) % TAU;
  if (turn > Math.PI) {
    return turn - TAU;
  }
  return turn < -Math.PI ? turn + TAU : turn;
};

/** Where a day's block lands on the canvas, in CSS pixels. */
const projectDay = (
  index: number,
  orbit: { elevation: number; spin: number },
  size: { height: number; width: number }
) => {
  const around = (((index % SEGMENTS) + 0.5) / SEGMENTS) * TAU - Math.PI;
  const level = Math.floor(index / SEGMENTS);
  const radius =
    TOWER_CAMERA.coreRadius - level * TOWER_CAMERA.taper + LABEL_REACH;
  const x = Math.cos(around) * radius;
  const z = Math.sin(around) * radius;
  const y =
    (level + 0.5) * TOWER_CAMERA.levelHeight - TOWER_CAMERA.targetHeight;
  const across = x * Math.cos(orbit.spin) - z * Math.sin(orbit.spin);
  const toward = x * Math.sin(orbit.spin) + z * Math.cos(orbit.spin);
  const sin = Math.sin(orbit.elevation);
  const cos = Math.cos(orbit.elevation);
  const scale =
    ((size.height / 2) * TOWER_CAMERA.zoom) /
    (TOWER_CAMERA.distance - y * sin - toward * cos);
  return {
    toward,
    x: size.width / 2 + across * scale,
    y: size.height / 2 - (y * cos - toward * sin) * scale,
  };
};

/** How far past the scale a record day reaches, 0..1 on a log scale. */
const overshoot = (count: number, reference: number, busiest: number) =>
  count > reference && busiest > reference
    ? Math.min(1, Math.log(count / reference) / Math.log(busiest / reference))
    : 0;

/** Sun (or moon) position and daylight for a local time. */
const skyFor = (date: Date) => {
  const hour = date.getHours() + date.getMinutes() / 60;
  const sunPhase = (hour - 6) / 12;
  const sunHeight = Math.sin(Math.PI * sunPhase);
  const isDay = sunHeight > -0.08;
  const phase = isDay ? sunPhase : ((hour + 6) % 24) / 12;
  const elevation = 0.1 + Math.max(Math.sin(Math.PI * phase), 0) * 0.95;
  const azimuth = -2.2 + Math.min(Math.max(phase, 0), 1) * 4.4;
  return {
    daylight: Math.min(Math.max((sunHeight + 0.1) / 0.4, 0), 1),
    sun: [
      Math.sin(azimuth) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation),
    ] as const,
  };
};

const compile = (
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader => {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error("Unable to create shader");
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    throw new Error(gl.getShaderInfoLog(shader) ?? "Shader failed to compile");
  }
  return shader;
};

const link = (
  gl: WebGL2RenderingContext,
  fragmentSource: string
): WebGLProgram => {
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentSource));
  gl.bindAttribLocation(program, 0, "aPosition");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "Program failed to link");
  }
  return program;
};

const nearestTexture = (gl: WebGL2RenderingContext): WebGLTexture => {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  return texture;
};

const uploadDays = (gl: WebGL2RenderingContext, days: readonly TowerDay[]) => {
  const reference = referenceCount(days);
  let busiest = 0;
  for (const day of days) {
    busiest = Math.max(busiest, day.count);
  }
  const data = new Uint8Array(SEGMENTS * LEVELS * 2);
  for (const [index, day] of days.entries()) {
    data[index * 2] = Math.round(blockDepth(day.count, reference) * BYTE);
    data[index * 2 + 1] = Math.round(
      overshoot(day.count, reference, busiest) * BYTE
    );
  }
  const texture = nearestTexture(gl);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RG8,
    SEGMENTS,
    LEVELS,
    0,
    gl.RG,
    gl.UNSIGNED_BYTE,
    data
  );
  return texture;
};

const startTower = (
  canvas: HTMLCanvasElement,
  gl: WebGL2RenderingContext,
  days: readonly TowerDay[],
  label: HTMLElement,
  onPick: (index: number) => void
) => {
  const field = link(gl, FIELD_FRAGMENT_SHADER);
  const dither = link(gl, DITHER_FRAGMENT_SHADER);
  const uniform = (program: WebGLProgram, name: string) =>
    gl.getUniformLocation(program, name);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const daysTexture = uploadDays(gl, days);
  const fieldTexture = nearestTexture(gl);
  const fieldBuffer = gl.createFramebuffer();

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const orbit = { x: 0, y: 0 };
  const pointer = { active: false, x: 0, y: 0 };
  let facing = angleFacing(days.length - 1);
  let angle = facing - Math.PI * 0.75;
  let hovered = -1;
  let palette = LIGHT_PALETTE;
  let pop = 0;
  let selected = -1;
  let strikeSpin = 0;
  let view = { elevation: TOWER_CAMERA.elevation as number, spin: angle };
  const picked = new Uint8Array(4);
  const startedAt = performance.now();

  let animationFrame = 0;
  let block = BLOCK_CSS_PIXELS;
  let fieldHeight = 1;
  let fieldWidth = 1;
  let height = 1;
  let reducedMotion = motionQuery.matches;
  let visible = true;
  let width = 1;

  const pick = () => {
    let index = -1;
    if (pointer.active) {
      const scale = canvas.width / width / block;
      gl.readPixels(
        Math.min(fieldWidth - 1, Math.floor(pointer.x * scale)),
        Math.min(fieldHeight - 1, Math.floor((height - pointer.y) * scale)),
        1,
        1,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        picked
      );
      const segment = (picked[2] ?? 0) - 1;
      const level = (picked[3] ?? 0) - 1;
      index = segment < 0 ? -1 : level * SEGMENTS + segment;
    }
    if (!days[index]) {
      hovered = -1;
      return;
    }
    if (index !== hovered) {
      hovered = index;
      onPick(index);
    }
  };

  const draw = (timestamp: number) => {
    const seconds = reducedMotion ? 0 : (timestamp - startedAt) / 1000;
    const progress = reducedMotion ? 1 : Math.min(seconds / BUILD_SECONDS, 1);
    const built = (1 - (1 - progress) ** 3) * days.length;
    const { daylight, sun } = skyFor(new Date());
    const sway = Math.sin(seconds * SWAY_SPEED) * SWAY_RANGE;
    angle +=
      shortestTurn(angle, facing + sway) * (reducedMotion ? 1 : TURN_EASING);
    angle += strikeSpin;
    strikeSpin *= STRIKE_DECAY;

    const targetX =
      pointer.active && !reducedMotion ? (pointer.x / width - 0.5) * 2 : 0;
    const targetY =
      pointer.active && !reducedMotion ? (pointer.y / height - 0.5) * 2 : 0;
    orbit.x += (targetX - orbit.x) * ORBIT_EASING;
    orbit.y += (targetY - orbit.y) * ORBIT_EASING;

    const spin = angle - orbit.x * ORBIT_RANGE;
    const elevation = TOWER_CAMERA.elevation + orbit.y * 0.12;
    view = { elevation, spin };
    const lit = selected < 0 ? days.length - 1 : selected;
    pop += (1 - pop) * (reducedMotion ? 1 : POP_EASING);
    const spot = projectDay(lit, { elevation, spin }, { height, width });
    label.style.transform = `translateY(${Math.round(spot.y)}px)`;
    label.style.width = `${Math.max(0, spot.x).toFixed(1)}px`;
    label.style.opacity = built > lit ? "1" : "0";

    gl.bindFramebuffer(gl.FRAMEBUFFER, fieldBuffer);
    gl.viewport(0, 0, fieldWidth, fieldHeight);
    gl.useProgram(field);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, daysTexture);
    gl.uniform1i(uniform(field, "uDays"), 0);
    gl.uniform2f(uniform(field, "uSize"), fieldWidth, fieldHeight);
    gl.uniform2f(uniform(field, "uOrbit"), spin, elevation);
    gl.uniform3fv(uniform(field, "uSun"), sun);
    gl.uniform1f(uniform(field, "uDaylight"), palette.isDark ? daylight : 1);
    gl.uniform1f(uniform(field, "uBuilt"), built);
    gl.uniform2f(
      uniform(field, "uSelected"),
      lit % SEGMENTS,
      Math.floor(lit / SEGMENTS)
    );
    gl.uniform1f(uniform(field, "uPop"), pop);
    gl.uniform1i(uniform(field, "uDark"), palette.isDark ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    pick();

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(dither);
    gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
    gl.uniform1i(uniform(dither, "uField"), 0);
    gl.uniform1f(uniform(dither, "uBlock"), block);
    gl.uniform3fv(uniform(dither, "uCool"), palette.cool);
    gl.uniform3fv(uniform(dither, "uWarmRamp"), palette.warm);
    gl.uniform4fv(uniform(dither, "uGround"), palette.ground);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    canvas.style.opacity = "1";
  };

  const render = (timestamp: number) => {
    draw(timestamp);
    animationFrame = window.requestAnimationFrame(render);
  };

  const drawOnce = () => {
    window.cancelAnimationFrame(animationFrame);
    animationFrame = window.requestAnimationFrame(draw);
  };

  const start = () => {
    window.cancelAnimationFrame(animationFrame);
    if (reducedMotion) {
      drawOnce();
      return;
    }
    if (visible && !document.hidden) {
      animationFrame = window.requestAnimationFrame(render);
    }
  };

  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;
    width = Math.max(1, Math.round(bounds.width));
    height = Math.max(1, Math.round(bounds.height));
    block = Math.max(1, Math.round(BLOCK_CSS_PIXELS * pixelRatio));
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    fieldWidth = Math.ceil(canvas.width / block);
    fieldHeight = Math.ceil(canvas.height / block);
    gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      fieldWidth,
      fieldHeight,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, fieldBuffer);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      fieldTexture,
      0
    );
    start();
  };

  const handlePointer = (event: PointerEvent) => {
    const bounds = canvas.getBoundingClientRect();
    pointer.active = true;
    pointer.x = Math.min(
      bounds.width,
      Math.max(0, event.clientX - bounds.left)
    );
    pointer.y = Math.min(
      bounds.height,
      Math.max(0, event.clientY - bounds.top)
    );
    if (reducedMotion) {
      drawOnce();
    }
  };

  const handlePointerLeave = () => {
    pointer.active = false;
    hovered = -1;
    if (selected >= 0) {
      facing = angleFacing(selected);
    }
    if (reducedMotion) {
      drawOnce();
    }
  };

  const handleReducedMotion = (event: MediaQueryListEvent) => {
    reducedMotion = event.matches;
    start();
  };

  const readTheme = () => {
    palette = canvas.closest(".dark") ? DARK_PALETTE : LIGHT_PALETTE;
    if (reducedMotion) {
      drawOnce();
    }
  };

  const themeObserver = new MutationObserver(readTheme);
  themeObserver.observe(document.documentElement, {
    attributeFilter: ["class"],
  });
  readTheme();

  const resizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    start();
  });
  resizeObserver.observe(canvas);
  visibilityObserver.observe(canvas);
  canvas.addEventListener("pointermove", handlePointer);
  canvas.addEventListener("pointerdown", handlePointer);
  canvas.addEventListener("pointerleave", handlePointerLeave);
  document.addEventListener("visibilitychange", start);
  motionQuery.addEventListener("change", handleReducedMotion);

  return {
    dispose: () => {
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointermove", handlePointer);
      canvas.removeEventListener("pointerdown", handlePointer);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      document.removeEventListener("visibilitychange", start);
      motionQuery.removeEventListener("change", handleReducedMotion);
      // The canvas outlives a restart with new data, so its context is kept.
      gl.deleteProgram(field);
      gl.deleteProgram(dither);
      gl.deleteTexture(daysTexture);
      gl.deleteTexture(fieldTexture);
      gl.deleteFramebuffer(fieldBuffer);
      gl.deleteBuffer(quad);
    },
    select: (index: number) => {
      // A day chosen on the scrubber may be round the back: turn to face it.
      if (index >= 0 && index !== hovered) {
        facing = angleFacing(index);
      }
      if (index !== selected) {
        pop = 0;
      }
      selected = index;
      if (reducedMotion) {
        drawOnce();
      }
    },
    strike: (x: number, y: number, direction: number) => {
      let nearest = 0;
      let distance = Number.POSITIVE_INFINITY;
      for (const index of days.keys()) {
        const spot = projectDay(index, view, { height, width });
        const reach = Math.hypot(spot.x - x, spot.y - y);
        if (spot.toward > 0 && reach < distance) {
          distance = reach;
          nearest = index;
        }
      }
      // A mouse left resting on the tower must not take the hit day back.
      pointer.active = false;
      hovered = -1;
      if (!reducedMotion) {
        strikeSpin = direction * STRIKE_SPIN;
      }
      return nearest;
    },
  };
};

/**
 * The year as a building: one block per day, deeper for busier days, lit for
 * the visitor's local time, with one lit day tied to its label. Decorative; `TowerLedger` is its accessible twin.
 */
export const CommitTower = ({
  className,
  days,
  onPick,
  ref,
  selected,
}: {
  className?: string;
  days: readonly TowerDay[] | null;
  /** Must be stable: a new function restarts the tower. */
  onPick: (index: number) => void;
  ref?: Ref<TowerHandle>;
  selected: number | null;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const towerRef = useRef<ReturnType<typeof startTower>>(null);

  useImperativeHandle(
    ref,
    () => ({
      strike: (x, y, direction) =>
        towerRef.current?.strike(x, y, direction) ?? null,
    }),
    []
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const label = labelRef.current;
    if (!(canvas && label && days)) {
      return;
    }
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      return;
    }
    try {
      const tower = startTower(canvas, gl, days, label, onPick);
      towerRef.current = tower;
      return () => {
        towerRef.current = null;
        tower.dispose();
      };
    } catch {
      // Without WebGL the hero keeps its copy and scrubber.
    }
  }, [days, onPick]);

  useEffect(() => {
    towerRef.current?.select(selected ?? -1);
  }, [days, selected]);

  const day = days?.[selected ?? days.length - 1];

  return (
    <div aria-hidden="true" className={cn("relative", className)}>
      <canvas
        className="block size-full opacity-0 transition-opacity duration-reveal [image-rendering:pixelated]"
        data-testid="commit-tower"
        ref={canvasRef}
      />
      <div
        className="pointer-events-none absolute top-0 left-0 border-primary border-t opacity-0"
        ref={labelRef}
      >
        <span className="absolute top-0 right-0 size-1.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-2 ring-background">
          <span
            className="absolute inset-0 scale-400 rounded-full border border-primary opacity-0 transition-[scale,opacity] duration-slow starting:scale-100 starting:opacity-100"
            key={day?.date}
          />
        </span>
        {day ? (
          <span className="absolute top-2 left-0 grid whitespace-nowrap">
            <span
              className="font-heading font-semibold text-2xl tabular-nums transition-[translate] duration-base starting:translate-y-1 sm:text-3xl"
              key={day.date}
            >
              {formatCount(day.count)}
            </span>
            <span className="text-micro text-muted-foreground sm:text-xs">
              {formatDay(day.date)}
            </span>
          </span>
        ) : null}
      </div>
    </div>
  );
};
