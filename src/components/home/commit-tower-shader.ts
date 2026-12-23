import {
  TOWER_LEVELS as LEVELS,
  TOWER_SEGMENTS as SEGMENTS,
} from "@/lib/commit-tower";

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
 * Output: r = light, g = warmth, b = day-in-ring + 1, a = ring + 1. Where no
 * day is hit b is 0 and r is the density of ground dots over the bare page.
 */
export const FIELD_FRAGMENT_SHADER = `#version 300 es
precision highp float;

out vec4 outColor;

uniform sampler2D uDays;
uniform vec2 uSize;
uniform vec2 uOrbit;
uniform vec3 uSun;
uniform float uDaylight;
uniform float uWarm;
uniform float uBuilt;
uniform vec2 uSelected;
uniform bool uDark;

const float PI = 3.14159265;
const float TAU = 6.2831853;
const float SEGMENTS = ${SEGMENTS}.0;
const float LEVELS = ${LEVELS}.0;
const float LEVEL_HEIGHT = 0.36;
const float BASE_RADIUS = 1.75;
const float TAPER = 0.02;
const float MAX_RADIUS = 3.15;
const float ZOOM = 3.9;
const float GROUND_REACH = 4.1;
const float HIT = 0.004;
const int MARCH_STEPS = 120;
const int SHADOW_STEPS = 48;

float hash(vec2 point) {
  return fract(sin(dot(point, vec2(12.9898, 78.233))) * 43758.5453);
}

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
      vec3 offset = abs(vec3(radius - core - depth * 0.5, height, local * arc));
      vec3 size = vec3(
        depth * 0.5 + 0.05,
        LEVEL_HEIGHT * 0.5 - 0.035,
        TAU / SEGMENTS * core * 0.42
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
  vec2 uv = (gl_FragCoord.xy - 0.5 * uSize) / uSize.y * 2.0;

  vec3 target = vec3(0.0, 4.55, 0.0);
  vec3 eye = target + 24.0 * vec3(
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
    // Night pools light around the tower; day only shows the shadow it casts.
    float fade = 1.0 - smoothstep(BASE_RADIUS, GROUND_REACH, length(point.xz));
    float density = uDark ? 0.25 + 0.35 * step(0.001, lit) : step(lit, 0.001);
    outColor = vec4(density * fade * 0.8, 0.0, 0.0, 0.0);
    return;
  }
  float ambient = mix(0.1, 0.3, uDaylight) + 0.12 * (normal.y * 0.5 + 0.5);
  float strength = mix(0.45, 0.95, uDaylight);

  float albedo = 0.7;
  float glow = 0.0;
  vec2 picked = vec2(0.0);
  if (cell.x >= 0.0) {
    picked = (cell.xy + 1.0) / 255.0;
    float radius = length(point.xz);
    bool isBlock = cell.z > 0.0 && radius > coreRadius(cell.y) + 0.03;
    if (isBlock) {
      albedo = 0.9;
      float turn = (atan(point.z, point.x) + PI) / TAU * SEGMENTS;
      float height = fract(point.y / LEVEL_HEIGHT);
      vec2 pane = vec2(fract(turn) * 4.0, height * 3.0);
      vec2 paneLocal = abs(fract(pane) - 0.5);
      float paneId = hash(floor(pane) + cell.xy * 7.0);
      float outward = abs(dot(normal, normalize(vec3(point.x, 0.0, point.z))));
      float window = step(paneLocal.x, 0.28) * step(paneLocal.y, 0.3) *
        step(paneId, 0.1 + 0.4 * cell.z) * step(0.7, outward);
      glow = window * (1.0 - uDaylight);
    }
    if (cell.xy == uSelected) {
      outColor = vec4(isBlock ? 0.667 : 0.5, 1.0, picked);
      return;
    }
  }

  float light = albedo * (ambient + lit * strength);
  float warmth = uWarm * lit * 0.4;
  light = mix(light, 1.0, glow);
  warmth = mix(warmth, 1.0, glow);

  outColor = vec4(clamp(light, 0.0, 1.0), clamp(warmth, 0.0, 1.0), picked);
}
`;

/**
 * Pass two turns the solved light into the picture: an ordered dither between
 * four tones of a cool ramp and a warm ramp, one decision per block. Pixels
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
  float warmThreshold = bayer8(block + vec2(3.0, 5.0));

  float scaled = clamp(field.r, 0.0, 0.999) * 3.0;
  int tone = int(floor(scaled)) + (fract(scaled) > threshold ? 1 : 0);
  bool warm = field.g > 0.04 + warmThreshold * 0.92;
  outColor = vec4(warm ? uWarmRamp[tone] : uCool[tone], 1.0);
}
`;
