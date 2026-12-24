import {
  TOWER_LEVELS as LEVELS,
  TOWER_SEGMENTS as SEGMENTS,
} from "@/lib/commit-tower";

/** Four-tone ramps and the ground dot, shared by the tower and the ball. */
export interface TowerPalette {
  /** Four tones, shadow to lit, as flat sRGB triples. */
  cool: number[];
  /** Premultiplied RGBA of one ground dot. */
  ground: number[];
  isDark: boolean;
  /** The same four tones for the lit day. */
  warm: number[];
}

export const DARK_PALETTE: TowerPalette = {
  cool: [0.075, 0.09, 0.13, 0.2, 0.25, 0.36, 0.45, 0.54, 0.7, 0.9, 0.92, 0.95],
  ground: [0.2, 0.22, 0.26, 1],
  isDark: true,
  warm: [0.16, 0.08, 0.05, 0.55, 0.25, 0.1, 1, 0.56, 0.24, 1, 0.86, 0.72],
};
export const LIGHT_PALETTE: TowerPalette = {
  cool: [0.15, 0.18, 0.27, 0.38, 0.45, 0.6, 0.67, 0.73, 0.83, 0.88, 0.9, 0.94],
  ground: [0.78, 0.8, 0.84, 1],
  isDark: false,
  warm: [0.36, 0.15, 0.06, 0.74, 0.31, 0.1, 0.96, 0.4, 0.08, 0.99, 0.78, 0.6],
};

/** Shared with the label that tracks the lit day across the canvas. */
export const TOWER_CAMERA = {
  coreRadius: 2.3,
  distance: 24,
  elevation: 0.4,
  levelHeight: 0.36,
  /** How far the lit day slides out of the wall. */
  pop: 0.26,
  taper: 0.02,
  targetHeight: 4.7,
  zoom: 3.75,
} as const;

export const VERTEX_SHADER = `#version 300 es
in vec2 aPosition;

void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

/**
 * Pass one ray-marches the tower once per dither block, not per screen pixel.
 * Each day is one cell of a polar grid (${SEGMENTS} days per ring), so the whole
 * year is a single repeated shape whose size is read from a data texture
 * (r = block depth, g = how far a record day overshoots the scale).
 * Each face takes a tone of its own (bright tops, mid fronts, dark flanks and
 * seams), so a ring reads as separate days stacked on the ring below.
 * Output: r = light, g = lit day, b = day-in-ring + 1, a = ring + 1. Where no
 * day is hit b is 0 and r is the density of ground dots over the bare page.
 */
export const FIELD_FRAGMENT_SHADER = `#version 300 es
precision highp float;

out vec4 outColor;

uniform sampler2D uDays;
uniform vec2 uOrbit;
uniform vec3 uSun;
uniform float uDaylight;
uniform float uBuilt;
uniform vec2 uSelected;
uniform float uPop;
uniform vec2 uCenter;
uniform float uUnit;
uniform vec3 uJolt;

const float PI = 3.14159265;
const float TAU = 6.2831853;
const float SEGMENTS = ${SEGMENTS}.0;
const float LEVELS = ${LEVELS}.0;
const float LEVEL_HEIGHT = ${TOWER_CAMERA.levelHeight};
const float BASE_RADIUS = ${TOWER_CAMERA.coreRadius};
const float TAPER = ${TOWER_CAMERA.taper};
const float MAX_RADIUS = 3.8;
const float ZOOM = ${TOWER_CAMERA.zoom.toFixed(2)};
const float GROUND_REACH = 4.7;
const float HIT = 0.004;
const int MARCH_STEPS = 120;
const int SHADOW_STEPS = 48;

float coreRadius(float level) {
  return BASE_RADIUS - level * TAPER;
}

// cell = (day in ring, ring, depth 0..1); x is -1 when nothing is built there.
float map(vec3 point, bool limit, out vec3 cell) {
  cell = vec3(-1.0);
  float ground = point.y;
  float radius = length(point.xz);
  float top = LEVELS * LEVEL_HEIGHT;
  float bound = max(radius - MAX_RADIUS, point.y - top);
  if (bound > 0.4) {
    return min(ground, bound);
  }
  float level = floor(point.y / LEVEL_HEIGHT);
  if (level < 0.0) {
    return ground;
  }
  if (level >= LEVELS) {
    return min(ground, point.y - top + 0.03);
  }

  float turn = (atan(point.z, point.x) + PI) / TAU * SEGMENTS;
  float segment = min(floor(turn), SEGMENTS - 1.0);
  float local = fract(turn) - 0.5;
  float grow = clamp(uBuilt - (level * SEGMENTS + segment), 0.0, 1.0);
  vec2 day = texelFetch(uDays, ivec2(int(segment), int(level)), 0).rg;
  float commits = day.r;
  float height = point.y - (level + 0.5) * LEVEL_HEIGHT;
  float arc = TAU / SEGMENTS * max(radius, 0.6);

  float gap = 1000.0;
  if (grow > 0.0) {
    float core = coreRadius(level);
    gap = max(radius - core, abs(height) - LEVEL_HEIGHT * 0.5);
    if (commits > 0.0) {
      // Record days cantilever past the regular silhouette.
      float depth = (0.1 + 0.62 * commits + 0.5 * day.g) * grow;
      // The lit day slides out of the wall like a drawer.
      if (vec2(segment, level) == uSelected) {
        depth += ${TOWER_CAMERA.pop} * uPop;
      }
      // A struck day kicks out with its neighbours, then settles.
      float around = abs(segment - uJolt.x);
      float near = max(
        0.0,
        1.0 - min(around, SEGMENTS - around) * 0.55 - abs(level - uJolt.y) * 0.4
      );
      depth = max(0.04, depth + 0.55 * uJolt.z * near * near);
      vec3 offset = abs(vec3(radius - core - depth * 0.5, height, local * arc));
      vec3 size = vec3(
        depth * 0.5 + 0.05,
        LEVEL_HEIGHT * 0.5 - 0.055,
        TAU / SEGMENTS * core * 0.41
      );
      vec3 outside = offset - size;
      float block = length(max(outside, 0.0)) +
        min(max(outside.x, max(outside.y, outside.z)), 0.0);
      gap = min(gap, block);
    }
    cell = vec3(segment, level, commits);
  }
  if (limit) {
    float wall = min(LEVEL_HEIGHT * 0.5 - abs(height), (0.5 - abs(local)) * arc);
    gap = min(gap, wall + 0.02);
  }
  return min(gap, ground);
}

vec3 normalAt(vec3 point) {
  vec3 cell;
  vec2 nudge = vec2(0.004, 0.0);
  return normalize(vec3(
    map(point + nudge.xyy, false, cell) - map(point - nudge.xyy, false, cell),
    map(point + nudge.yxy, false, cell) - map(point - nudge.yxy, false, cell),
    map(point + nudge.yyx, false, cell) - map(point - nudge.yyx, false, cell)
  ));
}

float shadow(vec3 origin) {
  vec3 cell;
  float travel = 0.05;
  for (int index = 0; index < SHADOW_STEPS; index++) {
    float gap = map(origin + uSun * travel, true, cell);
    if (gap < HIT) {
      return 0.0;
    }
    travel += max(gap, 0.02);
    if (travel > 16.0) {
      break;
    }
  }
  return 1.0;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - uCenter) * uUnit;

  vec3 target = vec3(0.0, ${TOWER_CAMERA.targetHeight}, 0.0);
  vec3 eye = target + ${TOWER_CAMERA.distance.toFixed(1)} * vec3(
    cos(uOrbit.y) * sin(uOrbit.x),
    sin(uOrbit.y),
    cos(uOrbit.y) * cos(uOrbit.x)
  );
  vec3 forward = normalize(target - eye);
  vec3 right = normalize(cross(forward, vec3(0.0, 1.0, 0.0)));
  vec3 up = cross(right, forward);
  vec3 direction = normalize(forward * ZOOM + right * uv.x + up * uv.y);

  vec3 cell = vec3(-1.0);
  vec3 point = eye;
  float travel = 0.0;
  bool hit = false;
  for (int index = 0; index < MARCH_STEPS; index++) {
    point = eye + direction * travel;
    float gap = map(point, true, cell);
    if (gap < HIT) {
      hit = true;
      break;
    }
    travel += max(gap, 0.012);
    if (travel > 90.0) {
      break;
    }
  }

  if (!hit) {
    outColor = vec4(0.0);
    return;
  }

  bool isGround = point.y < 0.02;
  vec3 normal = isGround ? vec3(0.0, 1.0, 0.0) : normalAt(point);
  float lit = max(dot(normal, uSun), 0.0) * shadow(point + normal * 0.03);
  if (isGround) {
    // A full halo of dots around the tower, denser where it is lit.
    float fade = 1.0 - smoothstep(BASE_RADIUS, GROUND_REACH, length(point.xz));
    float density = 0.25 + 0.35 * step(0.001, lit);
    outColor = vec4(density * fade * 0.8, 0.0, 0.0, 0.0);
    return;
  }

  // Tones are thirds of the ramp: 0 seam, 1/3 flank, 2/3 front, 1 top.
  float radius = length(point.xz);
  bool isBlock = cell.x >= 0.0 && cell.z > 0.0 &&
    radius > coreRadius(cell.y) + 0.03;
  float daylight = mix(0.82, 1.0, uDaylight);
  float outward = abs(dot(normal, normalize(vec3(point.x, 0.0, point.z))));
  float light = 0.03 + 0.12 * lit;
  if (normal.y > 0.6) {
    light = isBlock ? 0.84 + 0.16 * lit : 0.18 + 0.15 * lit;
  } else if (isBlock && normal.y > -0.6) {
    float key = smoothstep(0.0, 0.35, lit);
    light = outward > 0.7 ? 0.42 + 0.25 * key : 0.16 + 0.18 * key;
  }
  vec2 picked = cell.x < 0.0 ? vec2(0.0) : (cell.xy + 1.0) / 255.0;
  bool isSelected = isBlock && cell.xy == uSelected;
  outColor = vec4(
    clamp(isSelected ? light * 0.6 + 0.4 : light * daylight, 0.0, 1.0),
    isSelected ? 1.0 : 0.0,
    picked
  );
}
`;

/**
 * Pass two turns the solved light into the picture: an ordered dither between
 * four tones of a cool ramp, or a warm one for the lit day. Pixels
 * with neither tower nor ground dot stay transparent, so the page shows through.
 */
export const DITHER_FRAGMENT_SHADER = `#version 300 es
precision highp float;

out vec4 outColor;

uniform sampler2D uField;
uniform float uBlock;
uniform vec3 uCool[4];
uniform vec3 uWarmRamp[4];
uniform vec4 uGround;

float bayer2(vec2 point) {
  point = floor(point);
  return fract(point.x / 2.0 + point.y * point.y * 0.75);
}

float bayer4(vec2 point) {
  return bayer2(point * 0.5) * 0.25 + bayer2(point);
}

float bayer8(vec2 point) {
  return bayer4(point * 0.5) * 0.25 + bayer2(point);
}

void main() {
  vec2 block = floor(gl_FragCoord.xy / uBlock);
  vec4 field = texelFetch(uField, ivec2(block), 0);
  float threshold = bayer8(block);
  if (field.b == 0.0) {
    outColor = field.r > threshold ? uGround : vec4(0.0);
    return;
  }

  float scaled = clamp(field.r, 0.0, 0.999) * 3.0;
  // A little slack keeps faces that sit on a tone flat instead of speckled.
  float between = fract(scaled) * 1.1 - 0.05;
  int tone = int(floor(scaled)) + (between > threshold ? 1 : 0);
  bool warm = field.g > 0.5;
  outColor = vec4(warm ? uWarmRamp[tone] : uCool[tone], 1.0);
}
`;
