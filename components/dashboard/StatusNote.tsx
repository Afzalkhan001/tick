import type { DepositStatus } from "@/lib/account";

const WORDS: Record<DepositStatus, string> = {
  deposited: "Deposited",
  returned: "Sent back by bank",
  paused: "Paused",
};

const SHAPES: Record<DepositStatus, string> = {
  deposited: "M3 8.5 L6.5 12 L13 4.5",
  returned: "M4 4 L12 12 M12 4 L4 12",
  paused: "M5.5 3.5 V12.5 M10.5 3.5 V12.5",
};

export function StatusNote({ status }: { status: DepositStatus }) {
  return (
    <span className="status" data-status={status}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        <path d={SHAPES[status]} />
      </svg>
      {WORDS[status]}
    </span>
  );
}
