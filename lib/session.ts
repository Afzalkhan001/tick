import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { PERSON, buildAccount, isScenario } from "./account";
import { ALL_DONE, pathAfter } from "./setup";

// Sample access only. A real build needs one code per creator, limits on wrong guesses,
// and a proper sign-in before it shows anyone's money.
const SAMPLE_CODES = ["MORNING"];

export const INVITE_COOKIE = "tick_invite";
export const SCENARIO_COOKIE = "tick_sample";
// How many setup steps are finished. A real build keeps this with the member's record, where
// the browser can't change it. PAN and bank details are never put in a cookie.
export const SETUP_COOKIE = "tick_setup";

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
} as const;

export function readInvite(code: unknown) {
  if (typeof code !== "string") return null;
  const clean = code.trim().toUpperCase();
  return SAMPLE_CODES.includes(clean) ? clean : null;
}

export async function readSteps() {
  const done = Number((await cookies()).get(SETUP_COOKIE)?.value);
  return Number.isInteger(done) && done > 0 && done <= ALL_DONE ? done : 0;
}

/** Everything behind the front page goes through here, so none of it opens without an invite. */
export const getInvitee = cache(async () => {
  if (!readInvite((await cookies()).get(INVITE_COOKIE)?.value)) redirect("/");
  return PERSON;
});

/** Lets a setup step open once the ones before it are finished, until the agreement is signed. */
export async function reachStep(step: number) {
  const person = await getInvitee();
  const done = await readSteps();
  if (done >= ALL_DONE || step > done) redirect(pathAfter(done));
  return { person, done };
}

/** Every dashboard page and download needs an invite and a finished setup. */
export const getAccount = cache(async () => {
  await getInvitee();
  const done = await readSteps();
  if (done < ALL_DONE) redirect(pathAfter(done));
  const scenario = (await cookies()).get(SCENARIO_COOKIE)?.value;
  return buildAccount(isScenario(scenario) ? scenario : "usual");
});
