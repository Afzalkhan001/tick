import type { Metadata } from "next";
import Link from "next/link";
import { DepositChart } from "@/components/dashboard/DepositChart";
import { DepositTable } from "@/components/dashboard/DepositTable";
import { inr } from "@/lib/cycle";
import { longDate, monthName, monthTitle, shortDate } from "@/lib/dates";
import { getAccount } from "@/lib/session";

export const metadata: Metadata = { title: "Deposits" };

export default async function Deposits({
  searchParams,
}: {
  searchParams: Promise<{ month?: string | string[] }>;
}) {
  const [account, query] = await Promise.all([getAccount(), searchParams]);
  const month = account.months.find((m) => m.key === query.month) ?? account.months[0];
  const arrived = month.deposits.filter((d) => d.status === "deposited").length;

  if (month.deposits.length === 0) {
    return (
      <div className="lead">
        <h1>No deposits yet.</h1>
        <p>
          Your first one arrives on {longDate(account.firstDeposit)}, for what you earn on{" "}
          {shortDate(account.firstEarningDay)}. Every deposit after that is listed here, with the
          held amount and the fee.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="lead">
        <h1>{monthName(month.key)} deposits</h1>
        <p>
          {arrived} {arrived === 1 ? "deposit" : "deposits"} for days earned in{" "}
          {monthTitle(month.key)}, {inr(month.paid)} in your bank.
          {month.waiting > 0 && ` ${inr(month.waiting)} has not reached you yet.`}
        </p>
      </div>

      <nav className="months" aria-label="Month">
        {account.months.map((m) => (
          <Link
            key={m.key}
            href={`/dashboard/deposits?month=${m.key}`}
            aria-current={m === month ? "page" : undefined}
            scroll={false}
          >
            {monthName(m.key)}
          </Link>
        ))}
      </nav>

      <DepositChart
        key={`${account.scenario}-${month.key}`}
        deposits={month.deposits}
        length={month.length}
      />

      <DepositTable
        deposits={month.deposits.toReversed()}
        caption={`Deposits for ${monthTitle(month.key)}, newest first`}
      />
    </>
  );
}
