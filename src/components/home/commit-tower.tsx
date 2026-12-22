import { useEffect, useRef } from "react";

import {
  DITHER_FRAGMENT_SHADER,
  FIELD_FRAGMENT_SHADER,
  VERTEX_SHADER,
} from "@/components/home/commit-tower-shader";
import {
  blockDepth,
  describeDay,
  referenceCount,
  TOWER_LEVELS as LEVELS,
  TOWER_SEGMENTS as SEGMENTS,
} from "@/lib/commit-tower";
import type { TowerDay } from "@/lib/commit-tower";

const BLOCK_CSS_PIXELS = 3;
const BUILD_SECONDS = 3.4;
// Tailwind `lg`: where the hero switches from stacked to side by side.
const WIDE_QUERY = "(min-width: 64rem)";
// Below the breakpoint the text sits under the tower, so the tower keeps a
// fixed size and distance from the top however tall the hero grows.
const NARROW_TOWER_CENTER = 185;
const NARROW_TOWER_ZOOM = 1500;
const ORBIT_EASING = 0.06;
const ORBIT_RANGE = 0.5;
const IDLE_SPIN = 0.035;
const BYTE = 255;

const COOL_RAMP = [
  0.012, 0.063, 0.141, 0.043, 0.247, 0.596, 0.196, 0.475, 0.776, 0.957, 0.941,
  0.91,
];
const WARM_RAMP = [
  0.012, 0.063, 0.141, 0.43, 0.22, 0.17, 0.941, 0.604, 0.345, 1, 0.878, 0.741,
];

/** How far past the scale a record day reaches, 0..1 on a log scale. */
const overshoot = (count: number, reference: number, busiest: number) =>
  count > reference && busiest > reference
    ? Math.min(1, Math.log(count / reference) / Math.log(busiest / reference))
    : 0;

/** Sun (or moon) position, daylight and dusk warmth for a local time. */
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
    warmth: isDay ? 1 - Math.min(Math.abs(sunHeight) / 0.5, 1) : 0,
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
  surface: HTMLElement,
  label: HTMLElement,
  gl: WebGL2RenderingContext,
  days: readonly TowerDay[],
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

  const wideQuery = window.matchMedia(WIDE_QUERY);
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const orbit = { x: 0, y: 0 };
  const pointer = { active: false, x: 0, y: 0 };
  const hover = { level: -1, segment: -1 };
  let hovered = -1;
  let selected = -1;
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
    const day = days[index];
    if (!day) {
      hovered = -1;
      label.style.opacity = "0";
      return;
    }
    label.textContent = describeDay(day);
    label.style.opacity = "1";
    label.style.transform = `translate(${Math.min(pointer.x + 14, width - label.offsetWidth - 8)}px, ${Math.max(pointer.y - 30, 8)}px)`;
    if (index !== hovered) {
      hovered = index;
      onPick(index);
    }
  };

  const draw = (timestamp: number) => {
    const seconds = reducedMotion ? 0 : (timestamp - startedAt) / 1000;
    const isNarrow = !wideQuery.matches;
    const progress = reducedMotion ? 1 : Math.min(seconds / BUILD_SECONDS, 1);
    const built = (1 - (1 - progress) ** 3) * (days.length + 1);
    const { daylight, sun, warmth } = skyFor(new Date());

    const targetX =
      pointer.active && !reducedMotion ? (pointer.x / width - 0.5) * 2 : 0;
    const targetY =
      pointer.active && !reducedMotion ? (pointer.y / height - 0.5) * 2 : 0;
    orbit.x += (targetX - orbit.x) * ORBIT_EASING;
    orbit.y += (targetY - orbit.y) * ORBIT_EASING;

    gl.bindFramebuffer(gl.FRAMEBUFFER, fieldBuffer);
    gl.viewport(0, 0, fieldWidth, fieldHeight);
    gl.useProgram(field);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, daysTexture);
    gl.uniform1i(uniform(field, "uDays"), 0);
    gl.uniform2f(uniform(field, "uSize"), fieldWidth, fieldHeight);
    gl.uniform2f(
      uniform(field, "uCenter"),
      isNarrow ? 0 : (width / height) * 0.42,
      isNarrow ? 1 - (NARROW_TOWER_CENTER * 2) / height : 0.22
    );
    gl.uniform1f(
      uniform(field, "uZoom"),
      isNarrow ? NARROW_TOWER_ZOOM / height : 2.9
    );
    gl.uniform2f(
      uniform(field, "uOrbit"),
      0.5 + seconds * IDLE_SPIN - orbit.x * ORBIT_RANGE,
      0.2 + orbit.y * 0.12
    );
    gl.uniform3fv(uniform(field, "uSun"), sun);
    gl.uniform1f(uniform(field, "uDaylight"), daylight);
    gl.uniform1f(uniform(field, "uWarm"), warmth);
    gl.uniform1f(uniform(field, "uBuilt"), built);
    gl.uniform1f(uniform(field, "uToday"), days.length - 1);
    hover.segment = selected < 0 ? -1 : selected % SEGMENTS;
    hover.level = selected < 0 ? -1 : Math.floor(selected / SEGMENTS);
    gl.uniform2f(uniform(field, "uHover"), hover.segment, hover.level);
    gl.uniform1f(uniform(field, "uTime"), seconds);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    pick();

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(dither);
    gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
    gl.uniform1i(uniform(dither, "uField"), 0);
    gl.uniform1f(uniform(dither, "uBlock"), block);
    gl.uniform3fv(uniform(dither, "uCool"), COOL_RAMP);
    gl.uniform3fv(uniform(dither, "uWarmRamp"), WARM_RAMP);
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
    if (reducedMotion) {
      drawOnce();
    }
  };

  const handleReducedMotion = (event: MediaQueryListEvent) => {
    reducedMotion = event.matches;
    start();
  };

  const resizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    start();
  });
  resizeObserver.observe(canvas);
  visibilityObserver.observe(canvas);
  surface.addEventListener("pointermove", handlePointer);
  surface.addEventListener("pointerdown", handlePointer);
  surface.addEventListener("pointerleave", handlePointerLeave);
  document.addEventListener("visibilitychange", start);
  motionQuery.addEventListener("change", handleReducedMotion);

  return {
    dispose: () => {
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      surface.removeEventListener("pointermove", handlePointer);
      surface.removeEventListener("pointerdown", handlePointer);
      surface.removeEventListener("pointerleave", handlePointerLeave);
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
      selected = index;
      if (reducedMotion) {
        drawOnce();
      }
    },
  };
};

/**
 * The year as a building: one block per day, deeper for busier days, lit for
 * the visitor's local time. Decorative; `TowerLedger` is its accessible twin.
 */
export const CommitTower = ({
  days,
  onPick,
  selected,
}: {
  days: readonly TowerDay[] | null;
  /** Must be stable: a new function restarts the tower. */
  onPick: (index: number) => void;
  selected: number | null;
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelRef = useRef<HTMLParagraphElement>(null);
  const towerRef = useRef<ReturnType<typeof startTower>>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const label = labelRef.current;
    const surface = canvas?.closest<HTMLElement>("[data-tower-surface]");
    if (!(canvas && label && surface && days)) {
      return;
    }
    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      powerPreference: "high-performance",
    });
    if (!gl) {
      return;
    }
    try {
      const tower = startTower(canvas, surface, label, gl, days, onPick);
      towerRef.current = tower;
      return () => {
        towerRef.current = null;
        tower.dispose();
      };
    } catch {
      // Without WebGL the hero keeps its plain night-sky background.
    }
  }, [days, onPick]);

  useEffect(() => {
    towerRef.current?.select(selected ?? -1);
  }, [days, selected]);

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden bg-hero-night"
      data-testid="commit-tower"
    >
      <canvas
        className="absolute inset-0 size-full opacity-0 transition-opacity duration-700 [image-rendering:pixelated]"
        ref={canvasRef}
      />
      <p
        className="pointer-events-none absolute top-0 left-0 z-20 whitespace-nowrap rounded-md border border-hero-glow/40 bg-hero-deep/90 px-2.5 py-1 font-mono text-hero-light text-pico uppercase tracking-[0.14em] opacity-0 transition-opacity duration-150"
        ref={labelRef}
      />
    </div>
  );
};
