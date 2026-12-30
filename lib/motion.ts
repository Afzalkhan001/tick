/**
 * Who gets the scroll effects. Pinned scenes need some height, so a phone on its side gets the
 * plain layout, as does anyone who has asked their device for less motion.
 */
export const MOTION_QUERY = "(prefers-reduced-motion: no-preference) and (min-height: 480px)";

/** Runs before the first paint, so pinned sections have their full height from the start. */
export const MOTION_SCRIPT = `if(matchMedia("${MOTION_QUERY}").matches)document.documentElement.dataset.motion=""`;
