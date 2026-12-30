import { TICK_PATH } from "@/components/Logo";
import { ALL_DONE, STEPS } from "@/lib/setup";

const ARC = 100 / ALL_DONE;

/** The logo's ring, one part for each finished step. The tick waits for the last. */
export function Ring({ done, current }: { done: number; current?: number }) {
  const ticked = done === ALL_DONE;
  const gap = ticked ? 0 : 1.4; // the ring closes with the last step
  return (
    <div className="ring" data-ticked={ticked}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        {STEPS.map((step, i) => (
          <circle
            key={step.path}
            cx="50"
            cy="50"
            r="48"
            pathLength={100}
            strokeDasharray={`${ARC - gap} ${100 - ARC + gap}`}
            transform={`rotate(${-90 + (i * ARC + gap / 2) * 3.6} 50 50)`}
            data-state={i < done ? "done" : i === current ? "now" : "ahead"}
            data-newest={i === done - 1}
          />
        ))}
        {ticked && <path d={TICK_PATH} pathLength={1} />}
      </svg>
      {!ticked && (
        <ol aria-label="Setup steps">
          {STEPS.map((step, i) => (
            <li key={step.path} aria-current={i === current ? "step" : undefined}>
              <span>{step.name}</span>
              {i < done && (
                <svg viewBox="22 26 58 48" role="img" aria-label="Done">
                  <path d={TICK_PATH} />
                </svg>
              )}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
