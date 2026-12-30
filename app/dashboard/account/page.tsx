import type { Metadata } from "next";
import { StatusNote } from "@/components/dashboard/StatusNote";
import { TICK_PATH } from "@/components/Logo";
import { MemberCard } from "@/components/MemberCard";
import { longDate } from "@/lib/dates";
import { getAccount } from "@/lib/session";

export const metadata: Metadata = { title: "Account" };

function Done({ children }: { children: string }) {
  return (
    <span className="status" data-status="deposited">
      <svg viewBox="22 26 58 48" aria-hidden="true">
        <path d={TICK_PATH} strokeWidth={8} />
      </svg>
      {children}
    </span>
  );
}

export default async function AccountPage() {
  const account = await getAccount();
  const paused = account.scenario === "paused";

  const facts = [
    {
      title: "Bank account",
      value: `Ending ${account.bankEnding}`,
      detail: `₹1 test deposit received on ${longDate(account.verifiedOn)}`,
      state: <Done>Verified</Done>,
    },
    {
      title: "PAN",
      value: account.pan,
      detail: `Checked on ${longDate(account.verifiedOn)}`,
      state: <Done>Verified</Done>,
    },
    {
      title: "Agreement",
      value: "Signed with Aadhaar",
      detail: `Signed on ${longDate(account.signedOn)}`,
      state: <Done>Signed</Done>,
    },
    {
      title: "YouTube channel",
      value: account.channel,
      detail: `In Tamada's network, earning with Tick from ${longDate(account.firstEarningDay)}`,
      state: paused ? <StatusNote status="paused" /> : <Done>Connected</Done>,
    },
    {
      title: "WhatsApp",
      value: account.phone,
      detail: "Deposits, monthly settlements and alerts",
      state: <Done>On</Done>,
    },
  ];

  return (
    <div className="account">
      <div>
        <div className="lead">
          <h1>Your account</h1>
        </div>
        <dl className="facts">
          {facts.map((fact) => (
            <div key={fact.title}>
              <dt>{fact.title}</dt>
              <dd>
                <b>{fact.value}</b>
                <span>{fact.detail}</span>
              </dd>
              <dd className="facts-state">{fact.state}</dd>
            </div>
          ))}
        </dl>
      </div>

      <MemberCard
        name={account.name}
        channel={account.channel}
        art={account.art}
        note={`Ticked on ${longDate(account.tickedOn)}`}
        ticked
      />
    </div>
  );
}
