import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DepositTable } from "@/components/dashboard/DepositTable";
import { PrintButton } from "@/components/dashboard/PrintButton";
import { Logo } from "@/components/Logo";
import { inr } from "@/lib/cycle";
import { longDate, monthTitle } from "@/lib/dates";
import { getAccount } from "@/lib/session";

export const metadata: Metadata = { title: "Statement" };

export default async function Statement({ params }: { params: Promise<{ month: string }> }) {
  const [account, { month: key }] = await Promise.all([getAccount(), params]);
  const month = account.months.find((m) => m.key === key && m.settledOn);
  if (!month) notFound();

  return (
    <>
      <div className="paper-bar">
        <Link href="/dashboard/statements">All statements</Link>
        <Link href={`/dashboard/statements/${key}/invoice`}>Fee invoice</Link>
        <a href={`/dashboard/statements/${key}/csv`} download>
          Download CSV
        </a>
        <PrintButton />
      </div>

      <article className="paper">
        <header>
          <Logo />
          <p>
            {account.name}
            <br />
            {account.channel}
            <br />
            Account ending {account.bankEnding}
          </p>
        </header>
        <h1>{monthTitle(key)} statement</h1>

        <dl className="sums">
          <div className="sums-total">
            <dt>Earned</dt>
            <dd>{inr(month.earned)}</dd>
          </div>
          <div>
            <dt>Service fee, 5%</dt>
            <dd>−{inr(month.fee)}</dd>
          </div>
          <div className="sums-total">
            <dt>Received in your bank</dt>
            <dd>{inr(month.paid + month.held)}</dd>
          </div>
          <div>
            <dt>Paid in {month.deposits.length} morning deposits</dt>
            <dd>{inr(month.paid)}</dd>
          </div>
          <div>
            <dt>Held, returned on {longDate(month.settledOn!)}</dt>
            <dd>{inr(month.held)}</dd>
          </div>
        </dl>

        <h2>Every deposit</h2>
        <DepositTable deposits={month.deposits} caption={`Deposits for ${monthTitle(key)}`} />
      </article>
    </>
  );
}
