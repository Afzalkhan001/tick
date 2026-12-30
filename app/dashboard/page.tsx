import type { Metadata } from "next";
import Link from "next/link";
import { Art } from "@/components/Art";
import { MonthWall } from "@/components/dashboard/MonthWall";
import { StatusNote } from "@/components/dashboard/StatusNote";
import { Mark } from "@/components/Mark";
import type { Account } from "@/lib/account";
import { DATA_LAG, inr } from "@/lib/cycle";
import { addDays, monthName, shortDate } from "@/lib/dates";
import { getAccount } from "@/lib/session";

export const metadata: Metadata = { title: "Today" };

function headline(account: Account): { amount?: string; title: string; text: string } {
  const month = account.months[0];
  const latest = month.deposits.at(-1);
  if (!latest) {
    return {
      title: `You're ticked. Your first deposit comes on ${shortDate(account.firstDeposit)}.`,
      text: `Tick counts your earnings from today, ${shortDate(account.firstEarningDay)}. YouTube's daily figure takes about two days to arrive, and your deposit follows that morning.`,
    };
  }
  if (latest.status === "returned") {
    return {
      title: `Your bank sent ${inr(latest.paid)} back.`,
      text: `This morning's deposit to your account ending ${account.bankEnding} didn't go through. The money is still yours and we'll send it again. We've messaged you on WhatsApp.`,
    };
  }
  if (latest.status === "paused") {
    return {
      title: "Your payouts are paused.",
      text: `Your channel got a strike on ${shortDate(account.strikeOn!)}, so deposits have stopped for now. Your earnings still count, and ${inr(month.waiting)} is waiting. We'll message you on WhatsApp when deposits start again.`,
    };
  }
  return {
    amount: inr(latest.paid),
    title: "is in your bank.",
    text: `Deposited this morning to your account ending ${account.bankEnding}, for what you earned on ${shortDate(latest.earnedOn)}.`,
  };
}

export default async function Today() {
  const account = await getAccount();
  const month = account.months[0];
  const name = monthName(month.key);
  const latest = month.deposits.at(-1);
  const { amount, title, text } = headline(account);
  const tomorrow = addDays(account.today, 1);
  const recent = month.deposits.slice(-5).reverse();

  return (
    <>
      <div className="lead banner" data-status={latest?.status ?? "fresh"}>
        <div>
          <h1>
            {amount && <b>{amount}</b>} {title}
          </h1>
          <p>{text}</p>
        </div>
        <Art name={account.art} plain />
      </div>

      <div className="today">
        <MonthWall
          key={account.scenario}
          month={month.key}
          deposits={month.deposits}
          length={month.length}
          firstDeposit={account.firstDeposit}
        />

        <section aria-labelledby="so-far">
          <h2 id="so-far">{name} so far</h2>
          {month.earned > 0 && (
            <div className="share" aria-hidden="true">
              <i data-kind="paid" style={{ flexGrow: month.paid }} />
              {month.waiting > 0 && <i data-kind="waiting" style={{ flexGrow: month.waiting }} />}
              <i data-kind="held" style={{ flexGrow: month.held }} />
              <i data-kind="fee" style={{ flexGrow: month.fee }} />
            </div>
          )}
          <dl className="sums">
            <div className="sums-total">
              <dt>Earned</dt>
              <dd>{inr(month.earned)}</dd>
            </div>
            <div>
              <dt>
                <Mark kind="paid" /> Paid to your bank
              </dt>
              <dd>{inr(month.paid)}</dd>
            </div>
            {month.waiting > 0 && (
              <div className="sums-waiting">
                <dt>
                  <StatusNote status={latest!.status} />
                </dt>
                <dd>{inr(month.waiting)}</dd>
              </div>
            )}
            <div>
              <dt>
                <Mark kind="held" /> Held for you
              </dt>
              <dd>{inr(month.held)}</dd>
            </div>
            <div>
              <dt>
                <Mark kind="fee" /> Service fee
              </dt>
              <dd>{inr(month.fee)}</dd>
            </div>
          </dl>
          <p className="fine">
            Earned is YouTube's daily estimate
            {latest ? `, counted up to ${shortDate(latest.earnedOn)}` : ""}.
          </p>
        </section>
      </div>

      <div className="after">
        <section aria-labelledby="next">
          <h2 id="next">Coming up</h2>
          <ol className="coming">
            <li>
              <h3>{latest?.status === "paused" ? "On hold" : shortDate(latest ? tomorrow : account.firstDeposit)}</h3>
              <p>
                {latest?.status === "paused"
                  ? "Morning deposits start again once the pause is lifted."
                  : `Your deposit for ${shortDate(latest ? addDays(tomorrow, -DATA_LAG) : account.firstEarningDay)}, 90% of what you earned that day.`}
              </p>
            </li>
            <li>
              <h3>Around {shortDate(month.googlePays)}</h3>
              <p>
                Google pays {name}.{" "}
                {month.held > 0
                  ? `The ${inr(month.held)} held so far, and the rest of ${name}'s, comes back to you.`
                  : `The 5% held from ${name} comes back to you.`}
              </p>
            </li>
          </ol>
        </section>

        {recent.length > 0 && (
          <section aria-labelledby="recent">
            <div className="section-head">
              <h2 id="recent">Last five mornings</h2>
              <Link href="/dashboard/deposits">All deposits</Link>
            </div>
            <ul className="mornings">
              {recent.map((d) => (
                <li key={d.earnedOn}>
                  <span>{shortDate(d.paidOn)}</span>
                  <StatusNote status={d.status} />
                  <b>{inr(d.paid)}</b>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
