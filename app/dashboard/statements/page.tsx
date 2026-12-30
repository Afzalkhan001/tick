import type { Metadata } from "next";
import Link from "next/link";
import { inr } from "@/lib/cycle";
import { longDate, monthName, monthTitle } from "@/lib/dates";
import { getAccount } from "@/lib/session";

export const metadata: Metadata = { title: "Statements" };

export default async function Statements() {
  const account = await getAccount();
  const running = account.months[0];
  const ready = account.months.filter((m) => m.settledOn);

  return (
    <>
      <div className="lead">
        <h1>{ready.length > 0 ? "Statements and invoices" : "No statements yet."}</h1>
        <p>
          Each month gets a statement and an invoice for the service fee, once Google has paid.{" "}
          {monthName(running.key)}'s will be ready around {longDate(running.googlePays)}.
        </p>
      </div>

      {ready.length > 0 && (
        <ul className="papers">
          {ready.map((month) => (
            <li key={month.key}>
              <h2>{monthTitle(month.key)}</h2>
              <p>
                {inr(month.paid + month.held)} received, {inr(month.fee)} in fees
              </p>
              <div>
                <Link href={`/dashboard/statements/${month.key}`}>Statement</Link>
                <Link href={`/dashboard/statements/${month.key}/invoice`}>Fee invoice</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
