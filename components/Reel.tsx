import { PAID_SHARE, inr } from "@/lib/cycle";
import { Art, type ArtName } from "./Art";
import { TICK_PATH } from "./Logo";
import { Words } from "./Words";

/** What each example channel earned in a day. */
const CLIPS: { art: ArtName; earned: number }[] = [
  { art: "kitchen", earned: 9600 },
  { art: "road", earned: 2500 },
  { art: "game", earned: 18000 },
  { art: "tabla", earned: 1700 },
  { art: "lab", earned: 6700 },
  { art: "cricket", earned: 12500 },
  { art: "phone", earned: 25000 },
  { art: "print", earned: 4000 },
];

function Track({ paid }: { paid: boolean }) {
  return (
    <div className="reel-layer" data-paid={paid}>
      <ul className="reel-track" data-p>
        {CLIPS.map(({ art, earned }) => (
          <li key={art}>
            <Art name={art} />
            <p>
              <b>{inr(paid ? earned * PAID_SHARE : earned)}</b> {paid ? "in the bank" : "earned"}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * An editor's timeline, moved by scrolling. The same clips run twice, one layer grey and one in
 * colour, and the coloured layer is cut off at the playhead, so every clip turns into money as it
 * crosses.
 */
export function Reel() {
  return (
    <section className="reel" data-scroll="pin" aria-labelledby="reel-title">
      <div className="pin">
        <h2 id="reel-title" data-reveal>
          <Words>Every day you earn becomes a morning you're paid.</Words>
        </h2>
        <div className="reel-window" data-p data-v aria-hidden="true">
          <Track paid={false} />
          <Track paid />
          <div className="reel-head">
            <svg viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="50" />
              <path d={TICK_PATH} />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
