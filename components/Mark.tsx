import type { CSSProperties } from "react";
import { TICK_PATH } from "./Logo";

export type MarkKind = "paid" | "held" | "fee";

/** One tick. Its weight and shade say whether the rupee was paid, held or a fee. */
export function Mark({ kind, order = 0 }: { kind: MarkKind; order?: number }) {
  return (
    <svg
      viewBox="22 26 58 48"
      className="mark"
      data-kind={kind}
      style={{ "--i": order } as CSSProperties}
      aria-hidden="true"
    >
      <path d={TICK_PATH} pathLength={1} />
    </svg>
  );
}
