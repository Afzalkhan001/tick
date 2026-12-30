import type { ReactNode } from "react";
import { TICK_PATH } from "@/components/Logo";

/** Says what the step before has just confirmed. */
export function Passed({ children }: { children: ReactNode }) {
  return (
    <p className="status passed" role="status">
      <svg viewBox="22 26 58 48" aria-hidden="true">
        <path d={TICK_PATH} strokeWidth={8} />
      </svg>
      {children}
    </p>
  );
}
