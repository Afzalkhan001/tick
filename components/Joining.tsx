import { MemberCard } from "./MemberCard";
import { Words } from "./Words";

const STEPS = [
  { title: "A member nominates you", text: "There's no application form. We choose from the creators our members put forward." },
  { title: "Your channel joins Tamada's network", text: "More than 1,000 channels are already in it." },
  { title: "Your invite code arrives", text: "Type it in at the top of this page to open your invitation." },
  { title: "You pass three checks", text: "Your PAN, a ₹1 test deposit to your bank account, and an agreement you sign with Aadhaar." },
  { title: "You're ticked", text: "Your first deposit arrives on the second morning, then every morning after." },
];

export function Joining() {
  return (
    <section className="joining" id="joining" data-scroll="pass" aria-labelledby="joining-title">
      <div>
        <h2 id="joining-title" data-reveal>
          <Words>Every member was chosen by someone.</Words>
        </h2>
        <p className="joining-why">
          We decide who gets in, so being ticked means something.
        </p>
        <ol>
          {STEPS.map((step) => (
            <li key={step.title} className="rise" data-reveal>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
      <div className="member-turn" data-p>
        <MemberCard name="Your name" channel="Your channel" note="Waiting to be ticked" />
      </div>
    </section>
  );
}
