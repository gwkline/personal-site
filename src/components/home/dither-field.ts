import type { ExperimentGraphic } from "@/components/home/experiments";
import { BAYER_4 } from "@/lib/dither";

const BLOCK = 3;
const LEVELS = BAYER_4.length * BAYER_4.length;
const TONES = [0, 0.16, 0.4, 0.7, 1] as const;
const STILLNESS_QUERY = "(prefers-reduced-motion: reduce)";

/** What one cell shows: how dense its ink is, and how much of it is accent. */
interface Cell {
  accent: number;
  ink: number;
}

/** `x` runs 0 to `aspect`, `y` 0 to 1 downward; `time` is in seconds. */
type Field = (x: number, y: number, time: number, aspect: number) => Cell;

const smooth = (from: number, to: number, value: number) => {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

const STRANDS = 11;

/** Strands of light swelling and thinning as they fold, as in the Wallpaper Lab. */
const ribbons: Field = (x, y, time) => {
  const sweep =
    y +
    0.17 * Math.sin(x * 2.2 + time * 0.5) +
    0.06 * Math.sin(x * 5.1 - time * 0.3 + y * 3);
  const across = Math.abs(((sweep * STRANDS) % 1) - 0.5) * 2;
  const girth = 0.5 + 0.34 * Math.sin(x * 1.6 + sweep * 5 + time * 0.4);
  const light = 0.5 + 0.5 * Math.sin(x * 2.6 - sweep * 7 + time * 0.8);
  const strand = smooth(girth + 0.12, girth - 0.12, across);
  return {
    accent: smooth(0.55, 0.9, light),
    ink: strand * (0.22 + 0.78 * light),
  };
};

const DOOR_GAP = 0.62;
const DOOR_HALF = 0.17;

/** Three doors in the dark, the middle one lit, as in Depths. */
const doors: Field = (x, y, time, aspect) => {
  const centre = aspect / 2;
  const column = Math.round((x - centre) / DOOR_GAP);
  const across = Math.abs(x - centre - column * DOOR_GAP);
  const arch = 0.34 + (across / DOOR_HALF) ** 4 * 0.12;
  const isDoor =
    Math.abs(column) <= 1 && across < DOOR_HALF && y > arch && y < 0.8;
  const flicker = 0.9 + 0.1 * Math.sin(time * 9) * Math.sin(time * 5.3);
  const glow =
    Math.exp(-(((x - centre) / 0.55) ** 2) - ((y - 0.62) / 0.5) ** 2) * flicker;
  const floor = y > 0.8 ? smooth(1.15, 0.8, y) * 0.5 : 0;
  if (isDoor) {
    return column === 0
      ? { accent: 1, ink: 0.55 + 0.45 * glow * smooth(0.3, 0.8, y) }
      : { accent: 0, ink: 0.04 };
  }
  const course = (y * 9) % 1 < 0.1 ? 0.12 : 0;
  return {
    accent: smooth(0.25, 0.9, glow),
    ink: 0.12 + glow * 0.55 + floor * glow + course,
  };
};

/** Seventy-five days as a ridge line, a runner crossing it, as in 75 Hard. */
const ridge: Field = (x, y, time, aspect) => {
  const t = x / aspect;
  const height =
    0.58 -
    0.2 * Math.sin(t * 5.2 + 0.6) * Math.sin(t * 1.9) -
    0.07 * Math.sin(t * 17) -
    0.16 * t;
  const far = 0.42 - 0.1 * Math.sin(t * 3.1 + 2) - 0.05 * Math.sin(t * 11);
  const runner = (time * 0.12) % 1;
  const isTrack = Math.abs(y - height) < 0.012;
  if (isTrack) {
    return { accent: t <= runner ? 1 : 0, ink: 1 };
  }
  if (y > height) {
    return { accent: 0, ink: 0.62 - (y - height) * 1.1 };
  }
  return { accent: 0, ink: y > far ? 0.2 - (y - far) * 0.5 : 0 };
};

const NODES = 4;
const NODE_PITCH = 0.17;
const NODE_HEIGHT = 0.13;
const REBOOTING_NODE = 2;

const SERVER_FACE = { from: 0.035, to: 0.095 };

/** The open front of the rebooting server: its boot bar, as far as it has got. */
const bootCell = (t: number, isFace: boolean, time: number): Cell => {
  if (!isFace || t <= 0.06 || t >= 0.94) {
    return { accent: 0, ink: 0.2 };
  }
  const booted = (time * 0.16 + 0.6) % 1;
  return (t - 0.06) / 0.88 < booted
    ? { accent: 1, ink: 0.75 }
    : { accent: 0, ink: 0.08 };
};

/** A short rack of servers, one of them always coming back up, as in Homelab. */
const rack: Field = (x, y, time, aspect) => {
  const half = Math.min(aspect * 0.34, 1.3);
  const across = x - aspect / 2 + half;
  const down = y - 0.17;
  const node = Math.floor(down / NODE_PITCH);
  const within = down - node * NODE_PITCH;
  if (
    across < 0 ||
    across > half * 2 ||
    node < 0 ||
    node >= NODES ||
    within > NODE_HEIGHT
  ) {
    return { accent: 0, ink: 0 };
  }
  const t = across / (half * 2);
  const isFace = within > SERVER_FACE.from && within < SERVER_FACE.to;
  if (node === REBOOTING_NODE) {
    return bootCell(t, isFace, time);
  }
  const isLamp = isFace && ((t > 0.82 && t < 0.86) || (t > 0.9 && t < 0.94));
  if (isLamp) {
    const blink = Math.sin(time * 7 + node * 2.4 + (t > 0.88 ? 1.7 : 0));
    return { accent: 1, ink: blink > -0.6 ? 1 : 0.25 };
  }
  const isVent = isFace && t > 0.06 && t < 0.5 && (across * 16) % 1 < 0.5;
  return { accent: 0, ink: isVent ? 0.08 : 0.48 };
};

const MEMBERS = 7;

/** A union losing one member per arm until none are left, as in ts-pattern. */
const narrowing: Field = (x, y, time, aspect) => {
  const left = aspect * 0.12;
  const across = ((x - left) / (aspect - left * 2)) * MEMBERS;
  const down = ((y - 0.15) / 0.7) * MEMBERS;
  const arm = Math.floor(across);
  const member = Math.floor(down);
  const isGap = across - arm > 0.86 || down - member > 0.74;
  if (arm < 0 || arm >= MEMBERS || member < 0 || member >= MEMBERS || isGap) {
    return { accent: 0, ink: 0 };
  }
  if (member < arm) {
    return { accent: 0, ink: 0.07 };
  }
  const current = Math.floor(time * 2.5) % MEMBERS;
  if (member === arm) {
    return { accent: 1, ink: time === 0 || arm === current ? 1 : 0.6 };
  }
  return { accent: 0, ink: arm === current && time > 0 ? 0.75 : 0.42 };
};

export const EXPERIMENT_FIELDS: Record<ExperimentGraphic, Field> = {
  depths: doors,
  endurance: ridge,
  homelab: rack,
  narrowing,
  storybook: ribbons,
  wallpaper: ribbons,
};

/** Paints `field` into `canvas`, moving it while the enclosing link is hovered. */
export const startField = (canvas: HTMLCanvasElement, field: Field) => {
  const context = canvas.getContext("2d");
  const host = canvas.closest("a") ?? canvas;
  if (!context) {
    return () => {
      // Nothing was started.
    };
  }
  const motionQuery = window.matchMedia(STILLNESS_QUERY);
  let frame = 0;
  let time = 0;
  let last = 0;

  const paint = () => {
    const { height, width } = canvas;
    const style = getComputedStyle(canvas);
    const aspect = width / height;
    context.clearRect(0, 0, width, height);
    for (const accent of [false, true]) {
      context.fillStyle = accent ? style.caretColor : style.color;
      for (let row = 0; row < height; row += 1) {
        for (let column = 0; column < width; column += 1) {
          const x = ((column + 0.5) / width) * aspect;
          const y = (row + 0.5) / height;
          const cell = field(x, y, time, aspect);
          // The picture thins out toward its edges instead of ending at one.
          const edge =
            smooth(0, 0.14, x / aspect) *
            smooth(0, 0.14, 1 - x / aspect) *
            smooth(0, 0.2, y) *
            smooth(0, 0.2, 1 - y);
          const limit =
            ((BAYER_4[row % BAYER_4.length]?.[column % BAYER_4.length] ?? 0) +
              0.5) /
            LEVELS;
          const scaled =
            Math.max(0, Math.min(0.999, cell.ink * edge)) * (TONES.length - 1);
          const tone =
            TONES[Math.floor(scaled) + (scaled % 1 > limit ? 1 : 0)] ?? 0;
          if (tone > 0 && cell.accent > limit === accent) {
            context.globalAlpha = tone;
            context.fillRect(column, row, 1, 1);
          }
        }
      }
    }
  };

  const tick = (now: number) => {
    time += Math.min((now - last) / 1000, 0.05);
    last = now;
    paint();
    frame = requestAnimationFrame(tick);
  };
  const play = () => {
    if (motionQuery.matches || frame) {
      return;
    }
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const pause = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };
  const resize = () => {
    const bounds = canvas.getBoundingClientRect();
    canvas.width = Math.max(1, Math.round(bounds.width / BLOCK));
    canvas.height = Math.max(1, Math.round(bounds.height / BLOCK));
    paint();
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(canvas);
  const themeObserver = new MutationObserver(paint);
  themeObserver.observe(document.documentElement, {
    attributeFilter: ["class"],
  });
  host.addEventListener("pointerenter", play);
  host.addEventListener("pointerleave", pause);
  host.addEventListener("focus", play);
  host.addEventListener("blur", pause);

  return () => {
    pause();
    resizeObserver.disconnect();
    themeObserver.disconnect();
    host.removeEventListener("pointerenter", play);
    host.removeEventListener("pointerleave", pause);
    host.removeEventListener("focus", play);
    host.removeEventListener("blur", pause);
  };
};
