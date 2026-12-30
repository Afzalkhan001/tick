"use client";

import { useLayoutEffect } from "react";
import { follow, wake, whileMoving } from "@/lib/scroll";

/** Scenes with the most to draw. */
const HEAVY = ".reel, .wait, .journey, .morning";
/** By now the opening has played. */
const OPENING = 2100;

/**
 * Drawing a scene for the first time can hold the page up for a moment. So while the reader is
 * still on the first screen, each heavy scene is drawn once behind it, too faint to see.
 * `rested` hears when a scene is back in its place.
 */
function rehearse(rested: (scene: HTMLElement) => void) {
  const scenes = [...document.querySelectorAll<HTMLElement>(HEAVY)];
  let current: HTMLElement | undefined;
  let timer = setTimeout(next, OPENING);

  function rest() {
    if (!current) return;
    current.removeAttribute("data-rehearse");
    rested(current);
    current = undefined;
  }
  function next() {
    rest();
    current = scrollY < innerHeight / 2 ? scenes.shift() : undefined;
    if (!current) return stop();
    current.dataset.rehearse = "";
    timer = setTimeout(next, 180);
  }
  function stop() {
    clearTimeout(timer);
    rest();
    removeEventListener("scroll", stop);
  }
  addEventListener("scroll", stop, { passive: true, once: true });
  return stop;
}

/**
 * Drives every scroll effect on the page.
 * `data-scroll="pin"` runs from 0 to 1 while its content is pinned, `data-scroll="pass"` while it
 * crosses the screen. The number goes to the `data-p` elements inside as --p, and only to them:
 * setting it on the section would restyle everything in it on every frame.
 * `data-v` elements get the scroll speed as --v, and `data-reveal` ones get `data-in` when seen.
 */
function start() {
  const root = document.documentElement;
  root.dataset.motion = "";

  const scenes = [...document.querySelectorAll<HTMLElement>("[data-scroll]")].map((section) => ({
    section,
    pin: section.dataset.scroll === "pin",
    moved: [...section.querySelectorAll<HTMLElement>("[data-p]")],
    leaning: [...section.querySelectorAll<HTMLElement>("[data-v]")],
    from: 0,
    length: 1,
    p: -1,
    v: 0,
    live: false,
  }));
  let screen = innerHeight;

  function measure() {
    screen = innerHeight;
    for (const scene of scenes) {
      const box = scene.section.getBoundingClientRect();
      const top = box.top + scrollY;
      // The pinned part's own height, because innerHeight changes as a phone's address bar hides.
      const pinned = scene.pin ? (scene.section.firstElementChild as HTMLElement).offsetHeight : 0;
      scene.from = scene.pin ? top : top - screen;
      scene.length = Math.max(scene.pin ? box.height - pinned : box.height + screen, 1);
      scene.p = -1;
    }
    wake();
  }

  const stop = follow(({ scroll, speed }) => {
    for (const scene of scenes) {
      // Only scenes on screen, or nearly, get their own graphics layers.
      const live =
        scroll > scene.from - screen * 1.25 && scroll < scene.from + scene.length + screen * 1.25;
      if (live !== scene.live) {
        scene.live = live;
        scene.section.toggleAttribute("data-live", live);
      }
      const p = Math.min(Math.max((scroll - scene.from) / scene.length, 0), 1);
      if (p !== scene.p) {
        scene.p = p;
        const value = p.toFixed(4);
        for (const element of scene.moved) element.style.setProperty("--p", value);
      }
      const v = live ? speed : 0;
      if (v !== scene.v) {
        scene.v = v;
        for (const element of scene.leaning) element.style.setProperty("--v", v.toFixed(3));
      }
    }
  });

  const seen = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting || target.closest("[data-rehearse]")) continue;
        (target as HTMLElement).dataset.in = "";
        seen.unobserve(target);
      }
    },
    { rootMargin: "0px 0px -12%" },
  );
  for (const element of document.querySelectorAll("[data-reveal]:not([data-in])")) seen.observe(element);

  const sizes = new ResizeObserver(measure);
  sizes.observe(document.body);
  const cancel = rehearse((scene) => {
    // Look at its headings afresh: the ones seen during the rehearsal don't count.
    for (const element of scene.querySelectorAll("[data-reveal]:not([data-in])")) {
      seen.unobserve(element);
      seen.observe(element);
    }
  });
  return () => {
    cancel();
    stop();
    seen.disconnect();
    sizes.disconnect();
    for (const { section, moved, leaning } of scenes) {
      section.removeAttribute("data-live");
      for (const element of moved) element.style.removeProperty("--p");
      for (const element of leaning) element.style.removeProperty("--v");
    }
    delete root.dataset.motion;
  };
}

export function Motion() {
  useLayoutEffect(() => whileMoving(start), []);
  return null;
}
