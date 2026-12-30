import { MOTION_QUERY } from "./motion";

/** One moment of the page, shared by everything that moves with it. */
export interface Moment {
  /** Where the page is, in pixels, eased. */
  scroll: number;
  /** Where the browser says it is. */
  target: number;
  /** How fast it's moving: 0 at rest, up to 1 either way. */
  speed: number;
  now: number;
  /** Milliseconds since the last frame. */
  took: number;
}

/** Runs once a frame. Return true to be called again even if the page is at rest. */
type Follower = (moment: Moment) => boolean | void;

// Milliseconds to cover about two thirds of the way. Time, not frames, so 60 and 120 Hz feel alike.
const EASE = 105;
const SPEED_EASE = 130;

const followers = new Set<Follower>();
const moment: Moment = { scroll: 0, target: 0, speed: 0, now: 0, took: 16 };
let frame = 0;
let last = 0;

/** The share of the remaining distance to cover in this frame. */
export const share = (took: number, ease: number) => 1 - Math.exp(-took / ease);

function step(now: number) {
  const took = last ? now - last : 16;
  const dt = Math.min(took, 64);
  last = now;

  const target = window.scrollY;
  let gap = target - moment.scroll;
  // A jump, such as the browser going back to where the reader was. There's nothing to ease.
  if (Math.abs(gap) > innerHeight * 3) {
    moment.scroll = target;
    gap = 0;
  }
  moment.scroll += gap * share(dt, EASE);
  if (Math.abs(target - moment.scroll) < 0.25) moment.scroll = target;
  const rush = Math.min(Math.max((gap / innerHeight) * 2, -1), 1);
  moment.speed += (rush - moment.speed) * share(dt, SPEED_EASE);
  if (Math.abs(moment.speed) < 0.001) moment.speed = 0;
  moment.target = target;
  moment.now = now;
  moment.took = took;

  let busy = moment.scroll !== target || moment.speed !== 0;
  for (const follower of followers) busy = follower(moment) || busy;
  frame = busy ? requestAnimationFrame(step) : 0;
  if (!busy) last = 0;
}

/** Asks for a frame, if one isn't on its way. */
export function wake() {
  if (!frame) frame = requestAnimationFrame(step);
}

export function follow(follower: Follower) {
  if (!followers.size) {
    moment.scroll = window.scrollY;
    moment.speed = 0;
    addEventListener("scroll", wake, { passive: true });
  }
  followers.add(follower);
  wake();
  return () => {
    followers.delete(follower);
    if (followers.size) return;
    removeEventListener("scroll", wake);
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
  };
}

/** Runs `start` while scroll effects are wanted, and its cleanup when they stop being wanted. */
export function whileMoving(start: () => () => void) {
  const query = matchMedia(MOTION_QUERY);
  let stop: (() => void) | undefined;
  const sync = () => {
    stop?.();
    stop = query.matches ? start() : undefined;
  };
  sync();
  // Safari before 14 can't tell us about changes.
  query.addEventListener?.("change", sync);
  return () => {
    query.removeEventListener?.("change", sync);
    stop?.();
  };
}
