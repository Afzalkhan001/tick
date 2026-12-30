// Stands in for lib/session.ts in the GitHub Pages build. Gate.tsx does the checks.
import { PERSON, buildAccount, isScenario } from "@/lib/account";

export const getInvitee = async () => PERSON;

export const reachStep = async (step: number) => ({ person: PERSON, done: step });

export async function getAccount() {
  const scenario = process.env.NEXT_PUBLIC_SCENARIO;
  return buildAccount(isScenario(scenario) ? scenario : "usual");
}
