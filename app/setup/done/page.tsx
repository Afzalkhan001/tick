import type { Metadata } from "next";
import Link from "next/link";
import { Ring } from "@/components/setup/Ring";
import { shortDate } from "@/lib/dates";
import { getAccount } from "@/lib/session";
import { ALL_DONE } from "@/lib/setup";

export const metadata: Metadata = { title: "You're ticked" };

export default async function DonePage() {
  const account = await getAccount();
  return (
    <main className="setup-main">
      <div>
        <h1>You're ticked.</h1>
        <p>
          Tick counts your earnings from {shortDate(account.firstEarningDay)}. Your first deposit
          reaches your bank on {shortDate(account.firstDeposit)}, and we'll message you on WhatsApp
          when it does.
        </p>
        <Link className="button" href="/dashboard">
          Open your dashboard
        </Link>
      </div>
      <Ring done={ALL_DONE} />
    </main>
  );
}
