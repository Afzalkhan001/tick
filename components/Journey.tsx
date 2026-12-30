import type { CSSProperties } from "react";
import { Words } from "./Words";

const STOPS = [
  {
    date: "1 Nov",
    title: "You earn ₹10,000",
    text: "People watch your videos and YouTube adds up the day.",
    bank: "₹0",
  },
  {
    date: "3 Nov",
    title: "₹9,000 reaches your bank",
    text: "YouTube's daily figure takes about two days to arrive. Two people approve the payout, and it's deposited that morning.",
    bank: "₹9,000",
    paid: true,
  },
  {
    date: "25 Dec",
    title: "Google pays for November",
    text: "The payment goes to the network your channel is in. We match Google's final figure against every deposit you've had.",
    bank: "₹9,000",
  },
  {
    date: "After that",
    title: "The ₹500 we held comes back",
    text: "The last ₹500 was our fee, which you saw on the deposit in November.",
    bank: "₹9,500",
    paid: true,
  },
];

/** Scrolling down moves the story sideways, like film through a gate. */
export function Journey() {
  return (
    <section className="journey" id="how" data-scroll="pin" aria-labelledby="how-title">
      <div className="pin">
        <h2 id="how-title" data-reveal>
          <Words>Follow one day's earnings through Tick.</Words>
        </h2>
        <ol data-p>
          {STOPS.map((stop, i) => (
            <li
              key={stop.date}
              data-p
              data-paid={Boolean(stop.paid)}
              style={{ "--i": i } as CSSProperties}
            >
              <p className="journey-date">{stop.date}</p>
              <p className="journey-bank">
                <b>{stop.bank}</b> in your bank
              </p>
              <h3>{stop.title}</h3>
              <p>{stop.text}</p>
            </li>
          ))}
          <li className="journey-why" data-p style={{ "--i": STOPS.length } as CSSProperties}>
            <h3>How can Tick pay before Google does?</h3>
            <p>
              Your channel sits in Tamada's network on YouTube's Content Manager, so Google pays the
              network once a month. Tick pays you first, day by day, and Google's payment settles it
              later.
            </p>
          </li>
        </ol>
      </div>
    </section>
  );
}
