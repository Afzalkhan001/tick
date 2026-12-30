export const VERTEX = `
attribute vec2 position;
void main() { gl_Position = vec4(position, 0.0, 1.0); }
`;

// One solid piece of gold, ray-marched. It is a play button, a tick or a bar, and blends between
// them. Units: 1.0 = uR pixels, y points up, z points at the viewer.
export const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 uCenter;
uniform float uR;
uniform mat3 uTurn;    // object to world
uniform float uTick;   // 0 = play button, 1 = tick
uniform float uBar;    // 1 = the bar
uniform float uSplit;  // how far apart the bar's three pieces are
uniform float uRing;   // how much of the logo's ring is drawn
uniform float uReach;  // a sphere this big holds the whole shape
uniform float uShow;
uniform vec2 uLight;

const float EYE = 5.2;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

float segment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
}

float play(vec2 q) {
  const float k = 1.7320508;
  const float r = 0.60;
  vec2 p = vec2(abs(q.y) - r, q.x + 0.06 + r / k);
  if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
  p.x -= clamp(p.x, -2.0 * r, 0.0);
  return -length(p) * sign(p.y) - 0.19;
}

float tick(vec2 p) {
  return min(segment(p, vec2(-0.56, 0.00), vec2(-0.16, -0.40)),
             segment(p, vec2(-0.16, -0.40), vec2(0.62, 0.44))) - 0.165;
}

float block(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}

// The bar's pieces are to scale: 90, 5 and 5 parts of 2.0.
vec3 pieces(vec3 p) {
  float s = uSplit;
  return vec3(
    block(p - vec3(-0.10 - s * 0.24, 0.0, 0.0), vec3(0.90, 0.30, 0.30), 0.035),
    block(p - vec3(0.852 + s * 0.12, 0.0, 0.0), vec3(0.049, 0.30, 0.30), 0.022),
    block(p - vec3(0.952 + s * 0.40, 0.0, 0.0), vec3(0.049, 0.30, 0.30), 0.022));
}

float ring(vec3 p) {
  float a = uRing * 3.14159;
  vec2 sc = vec2(sin(a), cos(a));
  p.x = abs(p.x);
  float k = sc.y * p.x > sc.x * p.y ? dot(p.xy, sc) : length(p.xy);
  return sqrt(max(dot(p, p) + 1.21 - 2.2 * k, 0.0)) - 0.062;
}

float map(vec3 p) {
  float d = 1e5;
  if (uBar < 0.999) {
    float flat2 = mix(play(p.xy), tick(p.xy), uTick) + 0.085;
    vec2 w = vec2(flat2, abs(p.z) - 0.115);
    d = min(max(w.x, w.y), 0.0) + length(max(w, 0.0)) - 0.085;
  }
  if (uBar > 0.001) {
    vec3 b = pieces(p);
    float bar = min(b.x, min(b.y, b.z));
    d = uBar > 0.999 ? bar : mix(d, bar, uBar);
  }
  if (uRing > 0.002) d = min(d, ring(p));
  return d;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(1.0, -1.0) * 0.0012;
  return normalize(e.xyy * map(p + e.xyy) + e.yyx * map(p + e.yyx) +
                   e.yxy * map(p + e.yxy) + e.xxx * map(p + e.xxx));
}

// A dark photo studio: one soft key light, a long tube overhead, a rim light and a warm floor.
vec3 studio(vec3 d, float blur) {
  vec3 key = normalize(vec3(-0.55 + uLight.x * 0.7, 0.62 + uLight.y * 0.4, 0.75));
  float toKey = dot(d, key);
  vec3 c = vec3(1.0, 0.95, 0.86) * (2.6 * smoothstep(0.84 - blur, 0.97, toKey) + 0.42 * pow(max(toKey, 0.0), 3.0));
  float tube = d.y - 0.42 - 0.22 * d.x;
  c += vec3(1.0, 0.97, 0.92) * 1.5 * smoothstep(0.13 + blur, 0.02, abs(tube)) * smoothstep(-0.5, 0.3, d.z);
  c += vec3(1.0, 0.82, 0.55) * 2.0 * smoothstep(0.80 - blur, 0.97, dot(d, normalize(vec3(0.96, -0.12, 0.10))));
  c += vec3(1.0, 0.55, 0.22) * 0.16 * smoothstep(0.0, -0.9, d.y);
  c += 0.012 + 0.05 * max(d.y, 0.0);
  return c;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - uCenter) / uR;
  float far = dot(uv, uv);
  float grain = (hash(gl_FragCoord.xy) - 0.5) / 200.0;

  // Warm air behind the metal. It has no alpha of its own, so it adds to the page.
  vec3 air = vec3(0.30, 0.17, 0.045) * exp(-far * 0.8) * 0.24 * uShow;
  vec4 back = vec4(max(air + grain * step(0.002, air.r), 0.0), 0.0);

  vec3 eye = vec3(0.0, 0.0, EYE);
  vec3 ray = normalize(vec3(uv, -EYE));
  float b = dot(eye, ray);
  float h = b * b - (EYE * EYE - uReach * uReach);
  if (h < 0.0) { gl_FragColor = back; return; }

  // March in the object's own space. v * M multiplies by the transpose, which undoes the turn.
  vec3 ro = eye * uTurn;
  vec3 rd = ray * uTurn;
  float t = -b - sqrt(h);
  float end = -b + sqrt(h);
  float nearest = 1e5;
  float at = t;
  for (int i = 0; i < 64; i++) {
    float d = map(ro + rd * t);
    if (d < nearest) { nearest = d; at = t; }
    if (d < 0.0008 || t > end) break;
    t += d * 0.86;
  }
  float cover = 1.0 - clamp((nearest - 0.0008) * uR * 0.9, 0.0, 1.0);
  if (cover <= 0.0) { gl_FragColor = back; return; }

  vec3 p = ro + rd * at;
  vec3 n = normalAt(p);

  // The flat faces are very slightly domed, so light rolls over them.
  float face = smoothstep(0.75, 0.98, abs(n.z));
  n = normalize(n + vec3(p.xy * 0.34 * face, 0.0));

  vec3 metal = vec3(1.0, 0.63, 0.19);
  float rough = 0.10;
  if (uBar > 0.5) {
    vec3 parts = pieces(p);
    if (parts.y < parts.x && parts.y < parts.z) { metal = vec3(0.93, 0.90, 0.83); rough = 0.22; }
    if (parts.z < parts.x && parts.z < parts.y) { metal = vec3(0.17, 0.165, 0.155); rough = 0.16; }
  }

  vec3 world = uTurn * n;
  float facing = max(dot(world, -ray), 0.0);
  vec3 shine = studio(reflect(ray, world), rough);
  vec3 soft = studio(world, 0.55);
  vec3 tint = metal + (1.0 - metal) * 0.45 * pow(1.0 - facing, 5.0);
  vec3 col = tint * (shine * 0.86 + soft * 0.11);

  // Creases and undersides fall into shadow.
  float crease = clamp(map(p + n * 0.14) / 0.14, 0.0, 1.0);
  col *= 0.35 + 0.65 * crease;

  // Filmic curve: deep blacks, highlights that roll off to pale gold.
  col = clamp(col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);
  col = pow(col, vec3(0.4545)) + grain;
  float alpha = cover * uShow;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0) * alpha + back.rgb * (1.0 - alpha), alpha);
}
`;
