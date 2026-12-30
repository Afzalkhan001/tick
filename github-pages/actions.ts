"use client";

// Stands in for app/actions.ts in the GitHub Pages build.
import { isScenario } from "@/lib/account";
import { pathAfter } from "@/lib/setup";
import { go, readVisit, saveVisit } from "./visit";

export async function openInvite(code: string) {
  if (code.trim().toUpperCase() !== "MORNING") return null;
  saveVisit({ invited: true });
  const { done } = readVisit();
  return done === 0 ? "/invitation" : pathAfter(done);
}

export async function signOut() {
  saveVisit({ invited: false });
  await go("/", "usual");
}

export async function showSample(form: FormData) {
  const scenario = form.get("scenario");
  if (!isScenario(scenario)) return;
  saveVisit({ scenario });
  await go("/dashboard");
}

export async function restartSetup() {
  saveVisit({ done: 0, scenario: "usual" });
  await go("/invitation");
}
