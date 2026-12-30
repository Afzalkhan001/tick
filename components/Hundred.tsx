import { Words } from "./Words";

/** The gold bar in the middle is drawn by Stage, which cuts it as this section scrolls. */
export function Hundred() {
  return (
    <section className="hundred" id="hundred" data-scroll="pin" aria-labelledby="hundred-title">
      <div className="pin">
        <h2 id="hundred-title" data-reveal>
          <Words>Every ₹100, cut in the open.</Words>
        </h2>
        <dl className="split">
          <div data-p>
            <dt>₹90</dt>
            <dd>In your bank, two mornings after you earn it.</dd>
          </div>
          <div data-p>
            <dt>₹5</dt>
            <dd>Held for you, and returned after Google pays.</dd>
          </div>
          <div data-p>
            <dt>₹5</dt>
            <dd>Our service fee, shown on every deposit.</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
