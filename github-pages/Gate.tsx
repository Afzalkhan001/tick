"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { ALL_DONE, STEPS, pathAfter } from "@/lib/setup";
import { SCENARIO, address, readVisit } from "./visit";

/** Sends people where the real app's server would. */
export function Gate() {
  const path = usePathname().replace(/(.)\/$/, "$1");
  useEffect(() => {
    const inside = ["/invitation", "/setup", "/dashboard"].some((start) => path.startsWith(start));
    if (!inside) return;
    const { invited, done, scenario } = readVisit();
    if (!invited) {
      location.replace(address("/", "usual"));
      return;
    }

    const finished = path.startsWith("/dashboard") || path === "/setup/done";
    const step = STEPS.findIndex((s) => path.startsWith(s.path));
    const astray =
      path === "/setup" ||
      (finished && done < ALL_DONE) ||
      step > done ||
      (step >= 0 && done >= ALL_DONE);
    if (astray) location.replace(address(pathAfter(done)));
    else if (finished && scenario !== SCENARIO) location.replace(address(path));
  }, [path]);
  return null;
}
