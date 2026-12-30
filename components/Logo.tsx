export const TICK_PATH = "M30 51 L44 65 L72 35";

export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="45" />
        <path d={TICK_PATH} />
      </svg>
      Tick
    </span>
  );
}
