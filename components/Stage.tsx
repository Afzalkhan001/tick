"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { type Moment, follow, share, wake } from "@/lib/scroll";
import { TICK_PATH } from "./Logo";
import { FRAGMENT, VERTEX } from "./stageShader";

/** Where the gold is and what it looks like. */
interface Pose {
  /** Centre, as a share of the screen. */
  x: number;
  y: number;
  /** Size, as a share of the screen's shorter side. */
  size: number;
  /** Turns, in radians. */
  rx: number;
  ry: number;
  rz: number;
  tick: number;
  bar: number;
  split: number;
  ring: number;
  show: number;
}

const FIELDS = ["x", "y", "size", "rx", "ry", "rz", "tick", "bar", "split", "ring", "show"] as const;

const PLAY: Pose = {
  x: 0.7,
  y: 0.45,
  size: 0.46,
  rx: 0.12,
  ry: -0.55,
  rz: 0,
  tick: 0,
  bar: 0,
  split: 0,
  ring: 0,
  show: 1,
};

interface Key {
  /** The section this happens in. */
  in: string;
  /** How far through the section's own scroll. */
  at: number;
  /** Screens to add to that. */
  plus?: number;
  pose: Partial<Pose>;
  /** Changes for screens that are taller than they are wide. */
  tall?: Partial<Pose>;
}

const SPIN = Math.PI * 2;

/** The page's story. Each key starts from the pose before it. */
const STORY: Key[] = [
  { in: "#door", at: 0, pose: PLAY, tall: { x: 0.64, y: 0.25, size: 0.37 } },
  { in: "#what", at: 0, pose: { x: 0.74, y: 0.5, size: 0.42, ry: 0.5, rx: -0.1 }, tall: { x: 0.5, y: 0.24, size: 0.36 } },
  // It changes shape while it is side-on.
  { in: "#what", at: 0.34, pose: { ry: 1.15 } },
  { in: "#what", at: 0.52, pose: { ry: 2.05, tick: 1 } },
  { in: "#what", at: 0.88, pose: { ry: SPIN - 0.4, rx: 0.1 } },
  { in: "#what", at: 1, plus: 0.8, pose: { y: -0.45, ry: SPIN + 0.5, show: 0 }, tall: { y: -0.45 } },
  { in: "#hundred", at: 0, plus: -0.9, pose: { x: 0.5, y: 1.3, size: 0.41, rx: 0.9, ry: SPIN - 1.2, bar: 1 }, tall: { x: 0.5, y: 1.3, size: 0.3 } },
  { in: "#hundred", at: 0.08, pose: { y: 0.47, rx: 0.42, ry: SPIN - 0.5, show: 1 }, tall: { y: 0.42 } },
  { in: "#hundred", at: 0.3, pose: { ry: SPIN - 0.42 } },
  { in: "#hundred", at: 0.72, pose: { split: 1, rx: 0.34, ry: SPIN - 0.3 } },
  { in: "#hundred", at: 1, pose: { ry: SPIN - 0.22 } },
  { in: "#hundred", at: 1, plus: 0.7, pose: { y: -0.4, show: 0 }, tall: { y: -0.4 } },
  { in: "#closing", at: 0, plus: -0.9, pose: { x: 0.5, y: 0.95, size: 0.215, bar: 0, split: 0, rx: 0.5, ry: SPIN - 2.6 }, tall: { x: 0.5, y: 0.9, size: 0.3 } },
  { in: "#closing", at: 0, plus: -0.45, pose: { y: 0.55, show: 1, ry: SPIN - 1.5 }, tall: { y: 0.55 } },
  { in: "#closing", at: 0, pose: { y: 0.36, rx: 0.08, ry: SPIN, ring: 1 }, tall: { y: 0.32 } },
];

/** The invitation plays by itself, in seconds. */
const REVEAL: { at: number; pose: Partial<Pose>; tall?: Partial<Pose> }[] = [
  { at: 0, pose: { ...PLAY, x: 0.5, y: 0.5, size: 1.5, ry: -1.45, show: 0 }, tall: { x: 0.5, y: 0.5 } },
  { at: 0.8, pose: { size: 0.9, ry: -0.5, show: 1 } },
  { at: 1.5, pose: { size: 0.7, ry: 1.2 } },
  { at: 1.9, pose: { size: 0.55, ry: 2.1, tick: 1 } },
  { at: 3.1, pose: { x: 0.73, y: 0.49, size: 0.32, ry: SPIN - 0.38, rx: 0.1, ring: 1 }, tall: { x: 0.5, y: 0.26, size: 0.33 } },
];

interface Placed {
  at: number;
  pose: Pose;
}

const clamp = (value: number) => Math.min(Math.max(value, 0), 1);
const smooth = (t: number) => t * t * (3 - 2 * t);

function chain(keys: { pose: Partial<Pose>; tall?: Partial<Pose> }[], at: number[], tall: boolean) {
  let pose = PLAY;
  return keys.map((key, i): Placed => {
    // On a tall screen the wide layout's places don't apply, unless a key gives its own.
    const { x, y, size, ...rest } = key.pose;
    pose = tall ? { ...pose, ...rest, ...key.tall } : { ...pose, ...rest, x: x ?? pose.x, y: y ?? pose.y, size: size ?? pose.size };
    return { at: at[i], pose };
  });
}

function poseAt(keys: Placed[], at: number): Pose {
  const next = keys.findIndex((key) => key.at > at);
  if (next === 0) return keys[0].pose;
  if (next < 0) return keys[keys.length - 1].pose;
  const a = keys[next - 1];
  const b = keys[next];
  const t = smooth((at - a.at) / (b.at - a.at));
  const pose = { ...a.pose };
  for (const field of FIELDS) pose[field] += (b.pose[field] - a.pose[field]) * t;
  return pose;
}

/** Column-major rotation, z then y then x. */
function turn({ rx, ry, rz }: Pose) {
  const [a, b, c, d, e, f] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
  return [
    c * e, a * f + b * d * e, b * f - a * d * e,
    -c * f, a * e - b * d * f, b * e + a * d * f,
    d, -b * c, a * c,
  ];
}

/** Starts building the program. Nothing here waits for the graphics card. */
function build(gl: WebGLRenderingContext) {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return program;
}

/** Makes a built program ready to draw with. */
function use(gl: WebGLRenderingContext, program: WebGLProgram) {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const logs = gl.getAttachedShaders(program)?.map((shader) => gl.getShaderInfoLog(shader));
    throw new Error(`The gold can't be drawn: ${gl.getProgramInfoLog(program)} ${logs?.join(" ")}`);
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const uniform = (name: string) => gl.getUniformLocation(program, name);
  return {
    center: uniform("uCenter"),
    r: uniform("uR"),
    turn: uniform("uTurn"),
    tick: uniform("uTick"),
    bar: uniform("uBar"),
    split: uniform("uSplit"),
    ring: uniform("uRing"),
    reach: uniform("uReach"),
    show: uniform("uShow"),
    light: uniform("uLight"),
  };
}

/** The radius of a sphere that holds the whole shape. Pixels outside it cost almost nothing. */
function reach({ bar, split, ring }: Pose) {
  return Math.max(1.02, bar > 0 ? 1.1 + split * 0.4 : 0, ring > 0 ? 1.18 : 0);
}

const SOFTEST = 0.7;

function start(canvas: HTMLCanvasElement, home: boolean, fail: () => void) {
  const context = canvas.getContext("webgl", { alpha: true, antialias: false });
  if (!context) {
    fail();
    return;
  }
  const gl = context;
  let parallel = gl.getExtension("KHR_parallel_shader_compile");
  let program = build(gl);
  let u: ReturnType<typeof use> | undefined;
  let lost = false;

  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const touch = matchMedia("(pointer: coarse)").matches;
  const pointer = { x: 0, y: 0 };
  const lean = { x: 0, y: 0 };
  let keys: Placed[] = [];
  let blank = false;
  let began = 0;
  // Pixels per CSS pixel. It drops on machines that can't keep up.
  let quality = 1.75;
  let slow = 0;
  let settled = 0;
  let pace = 16;
  let before: { pace: number; quality: number } | undefined;
  let steady = false;

  /** The screen's height with a phone's address bar showing, which is what the layout uses. */
  const usual = () => parseFloat(getComputedStyle(canvas).minHeight) || canvas.clientHeight;
  // Kept from the last resize: reading them on each frame would make the browser lay out twice.
  let height = 0;
  let width = 1;

  function resize() {
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    height = usual();
    width = Math.max(w, 1);
    const most = Math.sqrt((touch ? 0.9e6 : 1.8e6) / Math.max(w * h, 1));
    const scale = Math.min(devicePixelRatio || 1, most, quality);
    quality = scale;
    const [cw, ch] = [Math.max(1, Math.round(w * scale)), Math.max(1, Math.round(h * scale))];
    // Setting a size wipes the canvas, so only do it for a real change.
    if (canvas.width === cw && canvas.height === ch) return;
    canvas.width = cw;
    canvas.height = ch;
    gl.viewport(0, 0, cw, ch);
  }

  function place() {
    const tall = height > canvas.clientWidth;
    if (!home) {
      keys = chain(REVEAL, REVEAL.map((key) => key.at), tall);
      return;
    }
    const sections = STORY.map((key) => document.querySelector(key.in));
    // While leaving the page, its sections can go before this canvas does.
    if (sections.includes(null)) return;
    const at = STORY.map((key, i) => {
      const box = sections[i]!.getBoundingClientRect();
      const own = Math.max(box.height - height, 0);
      return box.top + scrollY + key.at * own + (key.plus ?? 0) * height;
    });
    keys = chain(STORY, at, tall);
  }

  /** Softens the picture if frames keep coming late, and undoes it if that didn't help. */
  function adapt(now: number, took: number) {
    pace += (Math.min(took, 200) - pace) * 0.1;
    if (now - settled < 900) return;
    if (before) {
      // Still as slow, so the picture isn't what's holding the page up.
      if (pace > before.pace * 0.85) {
        quality = before.quality;
        steady = true;
        resize();
      }
      before = undefined;
    }
    if (took > 24) slow += Math.min(took / 24, 2.5);
    else slow = Math.max(0, slow - 0.5);
    if (steady || slow < 10 || quality <= SOFTEST) return;
    before = { pace, quality };
    quality = Math.max(quality * 0.7, SOFTEST);
    slow = 0;
    settled = now;
    resize();
  }
  /** Returns whether it needs another frame. */
  function draw({ scroll, target, speed, now, took }: Moment) {
    if (lost || !keys.length) return false;
    if (!u) {
      // Asking for the result too early would freeze the page until the card is done.
      if (parallel && !gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR)) return true;
      u = use(gl, program);
      settled = now;
    }
    began ||= now;
    const at = home ? (still ? target : scroll) : still ? Infinity : (now - began) / 1000;
    const pose = poseAt(keys, at);

    if (pose.show < 0.004) {
      if (!blank) gl.clear(gl.COLOR_BUFFER_BIT);
      blank = true;
      // The invitation starts out of sight and plays by itself; the main page waits for a scroll.
      return !home && !still;
    }
    if (!blank) adapt(now, took);
    blank = false;

    const follows = share(Math.min(took, 64), 320);
    lean.x += (pointer.x - lean.x) * follows;
    lean.y += (pointer.y - lean.y) * follows;
    const drift = still ? 0 : now / 1000;
    const rush = still ? 0 : speed;
    const enter = home && !still ? 1 - Math.pow(1 - clamp((now - began) / 1800), 4) : 1;
    const turned = {
      ...pose,
      rx: pose.rx + Math.sin(drift * 0.55) * 0.06 - lean.y * 0.22 - rush * 0.32,
      ry: pose.ry + Math.sin(drift * 0.4) * 0.13 + lean.x * 0.35 - (1 - enter) * 2.4,
      rz: pose.rz + rush * 0.1,
    };
    const scale = canvas.width / width;
    const short = Math.min(width, height) * scale;
    gl.uniform2f(u.center, pose.x * canvas.width, canvas.height - pose.y * height * scale);
    gl.uniform1f(u.r, pose.size * short * (0.8 + 0.2 * enter));
    gl.uniformMatrix3fv(u.turn, false, turn(turned));
    gl.uniform1f(u.tick, pose.tick);
    gl.uniform1f(u.bar, pose.bar);
    gl.uniform1f(u.split, pose.split);
    gl.uniform1f(u.ring, pose.ring);
    gl.uniform1f(u.reach, reach(pose));
    gl.uniform1f(u.show, pose.show * enter);
    gl.uniform2f(u.light, lean.x + Math.sin(drift * 0.3) * 0.25, lean.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return !still;
  }

  function onPointer(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    pointer.x = (event.clientX / innerWidth) * 2 - 1;
    pointer.y = 1 - (event.clientY / innerHeight) * 2;
  }
  // Phones take the graphics card away from pages in the background, then give it back.
  function onLost(event: Event) {
    event.preventDefault();
    lost = true;
    u = undefined;
  }
  function onRestored() {
    lost = false;
    parallel = gl.getExtension("KHR_parallel_shader_compile"); // extensions are lost with the card
    program = build(gl);
    gl.viewport(0, 0, canvas.width, canvas.height);
    wake();
  }

  const sizes = new ResizeObserver(() => {
    resize();
    place();
    wake();
  });
  resize();
  place();
  sizes.observe(canvas);
  sizes.observe(document.body);
  if (!still) addEventListener("pointermove", onPointer, { passive: true });
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);

  const stop = follow((moment) => {
    try {
      return draw(moment);
    } catch (error) {
      console.error(error);
      lost = true;
      fail();
      return false;
    }
  });

  return () => {
    stop();
    sizes.disconnect();
    removeEventListener("pointermove", onPointer);
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", onRestored);
    gl.deleteProgram(program);
  };
}

function Gold({ home }: { home: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [flat, setFlat] = useState(false);
  useEffect(() => {
    if (!flat) return start(canvas.current!, home, () => setFlat(true));
  }, [home, flat]);

  if (flat) {
    return (
      <svg className="stage-flat" viewBox="0 0 100 100" aria-hidden="true">
        <linearGradient id="flat-gold" x2="0.6" y2="1">
          <stop stopColor="#f4d984" />
          <stop offset="0.5" stopColor="#d4af37" />
          <stop offset="1" stopColor="#8f6a17" />
        </linearGradient>
        <g fill="none" stroke="url(#flat-gold)" strokeLinecap="round" strokeLinejoin="round">
          {home ? (
            <path d="M28 20 82 50 28 80Z" fill="url(#flat-gold)" strokeWidth="16" />
          ) : (
            <>
              <circle cx="50" cy="50" r="46" strokeWidth="5" />
              <path d={TICK_PATH} strokeWidth="13" />
            </>
          )}
        </g>
      </svg>
    );
  }
  return <canvas ref={canvas} className="stage-gold" data-home={home} aria-hidden="true" />;
}

/** The piece of gold that runs through the main page, and opens the invitation. */
export function Stage() {
  const path = usePathname();
  return <Gold key={path} home={path === "/"} />;
}
