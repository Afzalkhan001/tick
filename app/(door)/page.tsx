import { DashboardTour } from "@/components/DashboardTour";
import { EnterCode } from "@/components/EnterCode";
import { Hundred } from "@/components/Hundred";
import { Invite } from "@/components/Invite";
import { Joining } from "@/components/Joining";
import { Journey } from "@/components/Journey";
import { Logo } from "@/components/Logo";
import { Messages } from "@/components/Messages";
import { Motion } from "@/components/Motion";
import { Questions } from "@/components/Questions";
import { Reel } from "@/components/Reel";
import { Wait } from "@/components/Wait";
import { Words } from "@/components/Words";

export default function MainPage() {
  return (
    <div className="home">
      <Motion />
      <header className="bar">
        <a href="#door" aria-label="Tick, top of page">
          <Logo />
        </a>
        <nav aria-label="Main">
          <a href="#what">What Tick is</a>
          <a href="#how">How it works</a>
          <a href="#dashboard">Dashboard</a>
          <a href="#joining">Joining</a>
          <a href="#questions">Questions</a>
        </nav>
        <p>Invitation only</p>
      </header>

      <div className="door" id="door" data-scroll="pass">
        <h1 data-p>
          <Words>Cut the wait.</Words>
        </h1>
        <div className="door-row" data-p>
          <p>
            YouTube pays up to seven weeks after you earn. Tick puts 90% of each day's earnings in
            your bank two mornings later.
          </p>
          <Invite />
        </div>
      </div>

      <main>
        <section className="what" id="what" data-scroll="pin" aria-labelledby="what-title">
          <div className="pin">
            <h2 id="what-title">
              <Words lit>Tick is a daily payday for YouTube creators.</Words>
            </h2>
            <p data-p>
              YouTube pays once a month, up to seven weeks after you earn. With Tick, 90% of each
              day's earnings reaches your bank two mornings later.
            </p>
            <p data-p>
              We're an invitation-only service for creators in India. We work with Tamada's network
              of more than 1,000 YouTube channels.
            </p>
          </div>
        </section>

        <Reel />

        <Wait />
        <Journey />
        <Hundred />
        <DashboardTour />
        <Messages />

        <section className="checks" id="checks" aria-labelledby="checks-title">
          <h2 id="checks-title" data-reveal>
            <Words>Every payout is checked before it leaves.</Words>
          </h2>
          <div className="rise" data-reveal>
            <h3>What we check</h3>
            <ul data-list="ticks">
              <li>Two people approve each morning's payouts before any money moves.</li>
              <li>Each month, we match every payout against what Google actually paid.</li>
              <li>We confirm your PAN and bank account are yours before the first deposit.</li>
            </ul>
          </div>
          <div className="rise" data-reveal>
            <h3>When payouts pause</h3>
            <ul data-list="pauses">
              <li>You ask to leave Tick.</li>
              <li>Your channel gets a strike.</li>
              <li>Your earnings drop sharply.</li>
            </ul>
          </div>
        </section>

        <Joining />
        <Questions />

        <section className="closing" id="closing" aria-labelledby="closing-title">
          <h2 id="closing-title" data-reveal>
            <Words>Your turn to be ticked.</Words>
          </h2>
          <p>Members nominate creators, and we send the invitations. If yours has come, open it.</p>
          <EnterCode className="button">Enter your invite code</EnterCode>
        </section>
      </main>

      <footer className="foot">
        <Logo />
        <nav aria-label="Footer">
          <a href="#what">What Tick is</a>
          <a href="#how">How it works</a>
          <a href="#dashboard">Dashboard</a>
          <a href="#joining">Joining</a>
          <a href="#questions">Questions</a>
          <EnterCode>Enter a code</EnterCode>
        </nav>
        <p>
          Daily payouts use YouTube's estimated earnings. Each month is settled against Google's
          final figures. Amounts on this page are examples.
        </p>
      </footer>
    </div>
  );
}
