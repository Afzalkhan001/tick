import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/dashboard/PrintButton";
import { Logo } from "@/components/Logo";
import { inr } from "@/lib/cycle";
import { longDate, monthTitle } from "@/lib/dates";
import { getAccount } from "@/lib/session";

export const metadata: Metadata = { title: "Fee invoice" };

export default async function Invoice({ params }: { params: Promise<{ month: string }> }) {
  const [account, { month: key }] = await Promise.all([getAccount(), params]);
  const month = account.months.find((m) => m.key === key && m.settledOn);
  if (!month) notFound();

  return (
    <>
      <div className="paper-bar">
        <Link href="/dashboard/statements">All statements</Link>
        <Link href={`/dashboard/statements/${key}`}>Statement</Link>
        <PrintButton />
      </div>

      <article className="paper">
        <header>
          <Logo />
          <p>
            Billed to
            <br />
            {account.name}
            <br />
            {account.channel}
          </p>
        </header>
        <h1>Service fee invoice</h1>

        <dl className="paper-facts">
          <div>
            <dt>Invoice number</dt>
            <dd>SAMPLE-{key}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{longDate(month.settledOn!)}</dd>
          </div>
          <div>
            <dt>For</dt>
            <dd>{monthTitle(key)}</dd>
          </div>
        </dl>

        {/* No GST line yet: whether the 5% includes GST has not been decided. */}
        <dl className="sums">
          <div>
            <dt>Service fee, 5% of {inr(month.earned)} earned</dt>
            <dd>{inr(month.fee)}</dd>
          </div>
          <div className="sums-total">
            <dt>Total</dt>
            <dd>{inr(month.fee)}</dd>
          </div>
        </dl>
        <p className="fine">Already taken from your morning deposits. There is nothing to pay.</p>
      </article>
    </>
  );
}
