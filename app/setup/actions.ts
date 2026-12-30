"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SCENARIO_COOKIE, SETUP_COOKIE, cookieOptions, reachStep } from "@/lib/session";
import { ALL_DONE, SAMPLE_ACCOUNTS, SAMPLE_IFSC, SAMPLE_PANS, pathAfter } from "@/lib/setup";

export interface CheckResult {
  /** The field the message belongs to. */
  field?: string;
  message?: string;
}

const NOT_SAMPLE = "Only the sample details below work here. Please don't enter real ones.";

const clean = (value: FormDataEntryValue | null) =>
  typeof value === "string" ? value.replace(/\s/g, "").toUpperCase() : "";

const pick = <T extends object>(samples: T, key: string) =>
  Object.hasOwn(samples, key) ? samples[key as keyof T] : undefined;

/** Stands in for the time a real PAN or bank check takes. */
const checking = () => new Promise((resolve) => setTimeout(resolve, 1200));

async function finish(step: number, done: number) {
  const now = Math.max(done, step + 1);
  (await cookies()).set(SETUP_COOKIE, String(now), cookieOptions);
  return now;
}

export async function checkPan(_: CheckResult, form: FormData): Promise<CheckResult> {
  const { person, done } = await reachStep(0);
  const pan = clean(form.get("pan"));
  const field = "pan";
  if (!pan) return { field, message: "Enter your PAN." };
  if (!/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)) {
    return { field, message: "A PAN has 5 letters, 4 numbers, then 1 letter." };
  }

  const answer = pick(SAMPLE_PANS, pan);
  if (!answer) return { field, message: NOT_SAMPLE };
  await checking();
  if (answer === "unknown") {
    return { field, message: "There's no PAN with this number. Check it against your card." };
  }
  if (answer === "other-name") {
    return {
      field,
      message: `This PAN isn't in the name ${person.name}. If your invitation has the wrong name, tell Tamada.`,
    };
  }
  redirect(pathAfter(await finish(0, done)));
}

export async function checkBank(_: CheckResult, form: FormData): Promise<CheckResult> {
  const { person, done } = await reachStep(1);
  const account = clean(form.get("account"));
  const again = clean(form.get("again"));
  const ifsc = clean(form.get("ifsc"));
  if (!/^\d{9,18}$/.test(account)) {
    return { field: "account", message: "Enter the full account number, 9 to 18 digits." };
  }
  if (account !== again) {
    return { field: "again", message: "The two account numbers don't match." };
  }
  if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) {
    return { field: "ifsc", message: "An IFSC has 4 letters, a zero, then 6 letters or numbers." };
  }

  const answer = pick(SAMPLE_ACCOUNTS, account);
  if (!answer) return { field: "account", message: NOT_SAMPLE };
  if (ifsc !== SAMPLE_IFSC) return { field: "ifsc", message: NOT_SAMPLE };
  await checking();
  if (answer === "returned") {
    return {
      field: "account",
      message: "The bank sent our ₹1 back. Check the account number and the IFSC.",
    };
  }
  if (answer === "other-name") {
    return {
      field: "account",
      message: `This account isn't in the name ${person.name}. Your deposits need an account in your own name.`,
    };
  }
  redirect(pathAfter(await finish(1, done)));
}

/** What the e-sign provider reports when it sends someone back. */
export async function returnFromSigning(form: FormData) {
  const { done } = await reachStep(2);
  const result = form.get("result");
  if (result !== "signed") {
    redirect(`/setup/agreement?signing=${result === "failed" ? "failed" : "cancelled"}`);
  }
  if ((await finish(2, done)) === ALL_DONE) {
    (await cookies()).set(SCENARIO_COOKIE, "fresh", cookieOptions);
  }
  redirect("/setup/done");
}
