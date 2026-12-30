// Used only by the GitHub Pages build. Pages can't run a server, so this keeps in the browser what
// the real app keeps in cookies. Sample data only: it protects nothing.
import { type Scenario, isScenario } from "@/lib/account";
import { ALL_DONE } from "@/lib/setup";

const ROOT = process.env.NEXT_PUBLIC_ROOT ?? "";
const KEY = "tick";

/** The sample day this copy of the site was built for. */
export const SCENARIO = process.env.NEXT_PUBLIC_SCENARIO as Scenario;

interface Visit {
  invited: boolean;
  done: number;
  scenario: Scenario;
}

export function readVisit(): Visit {
  let saved: Partial<Visit> = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") ?? {};
  } catch {
    // Storage is blocked or holds something else. Start again.
  }
  const done = Number(saved.done);
  return {
    invited: saved.invited === true,
    done: Number.isInteger(done) && done > 0 && done <= ALL_DONE ? done : 0,
    scenario: isScenario(saved.scenario) ? saved.scenario : "usual",
  };
}

export function saveVisit(change: Partial<Visit>) {
  localStorage.setItem(KEY, JSON.stringify({ ...readVisit(), ...change }));
}

/** The full address of a page, in the copy of the site for the chosen sample day. */
export function address(path: string, scenario = readVisit().scenario) {
  const base = scenario === "usual" ? ROOT : `${ROOT}/${scenario}`;
  return `${base}${path === "/" ? "" : path}/`;
}

/** Never settles, so buttons keep saying they're working until the next page loads. */
export function go(path: string, scenario?: Scenario) {
  location.assign(address(path, scenario));
  return new Promise<never>(() => {});
}
