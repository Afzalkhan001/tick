import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { restartSetup, showSample, signOut } from "@/app/actions";
import { Art } from "@/components/Art";
import { Tabs } from "@/components/dashboard/Tabs";
import { Logo } from "@/components/Logo";
import { SCENARIOS } from "@/lib/account";
import { getAccount } from "@/lib/session";
import "./dashboard.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const account = await getAccount();
  return (
    <div className="dash">
      <header className="dash-top">
        <Link href="/dashboard" aria-label="Tick, today">
          <Logo />
        </Link>
        <Tabs />
        <p className="dash-who">
          <Art name={account.art} plain />
          <span>{account.channel}</span>
        </p>
        <form action={signOut}>
          <button className="quiet-button">Sign out</button>
        </form>
      </header>

      <main className="dash-main">{children}</main>

      <form className="sample" action={showSample}>
        <p>Sample data. Show the dashboard on another day:</p>
        <div>
          {Object.entries(SCENARIOS).map(([key, label]) => (
            <button key={key} name="scenario" value={key} aria-pressed={key === account.scenario}>
              {label}
            </button>
          ))}
          <button formAction={restartSetup}>Go through setup again</button>
        </div>
      </form>
    </div>
  );
}
