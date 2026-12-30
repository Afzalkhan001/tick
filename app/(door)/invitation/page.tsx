import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { MemberCard } from "@/components/MemberCard";
import { getInvitee } from "@/lib/session";

export const metadata: Metadata = {
  title: "Your invitation",
  robots: { index: false, follow: false },
};

export default async function InvitationPage() {
  const person = await getInvitee();
  const firstName = person.name.split(" ")[0];

  return (
    <>
      <header className="top">
        <Logo />
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <h1>{firstName}, you're invited.</h1>
            <p className="lede">
              Tamada has chosen {person.channel} for Tick. 90% of each day's YouTube earnings
              reaches your bank two mornings later.
            </p>
            <div className="hero-actions">
              <Link className="button" href="/setup">
                Accept your invitation
              </Link>
              <Link href="/#how">How Tick works</Link>
            </div>
          </div>
        </section>

        <section className="accept" aria-labelledby="accept-title">
          <div>
            <h2 id="accept-title">Three checks, then you're ticked.</h2>
            <dl>
              <div>
                <dt>PAN</dt>
                <dd>We check that it's in your name.</dd>
              </div>
              <div>
                <dt>Bank account</dt>
                <dd>We send ₹1 to make sure it's yours.</dd>
              </div>
              <div>
                <dt>Agreement</dt>
                <dd>You sign it with Aadhaar.</dd>
              </div>
            </dl>
            <Link className="button" href="/setup">
              Accept your invitation
            </Link>
          </div>
          <MemberCard name={person.name} channel={person.channel} art={person.art} note="Invited by Tamada" />
        </section>
      </main>

      <footer className="foot">
        <p>
          Daily payouts use YouTube's estimated earnings. Each month is settled against Google's
          final figures.
        </p>
      </footer>
    </>
  );
}
