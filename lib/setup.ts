/** What a creator finishes before the dashboard opens, in order. */
export const STEPS = [
  { path: "/setup/pan", name: "PAN" },
  { path: "/setup/bank", name: "Bank account" },
  { path: "/setup/agreement", name: "Agreement" },
] as const;

export const ALL_DONE = STEPS.length;

/** Where someone goes with this many steps finished. */
export function pathAfter(done: number) {
  return done >= ALL_DONE ? "/dashboard" : STEPS[done].path;
}

// Sample answers for the PAN and bank checks. None can be a real PAN or account: the fourth
// letter of a real PAN is never M, and no bank uses the code TICK.
export const SAMPLE_PANS = {
  DUMMY0826K: "match",
  DUMMY0000X: "other-name",
  DUMMY1111N: "unknown",
} as const;

export const SAMPLE_IFSC = "TICK0000001";
export const SAMPLE_BANK = "Sample Bank";

export const SAMPLE_ACCOUNTS = {
  "000000004417": "match",
  "000000000002": "other-name",
  "000000000001": "returned",
} as const;
