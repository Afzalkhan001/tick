"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isScenario } from "@/lib/account";
import {
  INVITE_COOKIE,
  SCENARIO_COOKIE,
  SETUP_COOKIE,
  cookieOptions,
  getAccount,
  readInvite,
  readSteps,
} from "@/lib/session";
import { pathAfter } from "@/lib/setup";

/** Returns where the code leads, or null if we don't have it. */
export async function openInvite(code: string) {
  const invite = readInvite(code);
  if (!invite) return null;
  (await cookies()).set(INVITE_COOKIE, invite, cookieOptions);
  const done = await readSteps();
  return done === 0 ? "/invitation" : pathAfter(done);
}

export async function signOut() {
  (await cookies()).delete(INVITE_COOKIE);
  redirect("/");
}

export async function showSample(form: FormData) {
  await getAccount();
  const scenario = form.get("scenario");
  if (!isScenario(scenario)) return;
  (await cookies()).set(SCENARIO_COOKIE, scenario, cookieOptions);
  revalidatePath("/dashboard", "layout");
}

/** Sample data only: forgets the finished setup so it can be walked through again. */
export async function restartSetup() {
  const jar = await cookies();
  jar.delete(SETUP_COOKIE);
  jar.delete(SCENARIO_COOKIE);
  redirect("/invitation");
}
