import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { TICK_PATH } from "@/components/Logo";
import { inr } from "@/lib/cycle";
import { longDate, monthTitle, shortDate } from "@/lib/dates";
import { getAccount } from "@/lib/session";

export const metadata: Metadata = { title: "Held for you" };

export default async function Held() {
  const account = await getAccount();
  const running = account.months[0];
  const held = account.months.filter((m) => !m.settledOn).reduce((a, m) => a + m.held, 0);

  return (
    <>
      <div className="lead">
        <h1>{held > 0 ? `${inr(held)} is held for you.` : "Nothing is held yet."}</h1>
        <p>
          We hold 5% of each day because YouTube's daily figures are estimates. When Google pays the
          final amount for the month, the held money goes back to your bank.
        </p>
      </div>

      <ul className="holds">
        {account.months.map((month) => {
          const days = month.deposits.length;
          return (
            <li key={month.key}>
              <svg
                viewBox="0 0 100 100"
                aria-hidden="true"
                data-returned={Boolean(month.settledOn)}
                style={{ "--share": month.settledOn ? 1 : days / month.length } as CSSProperties}
              >
                <circle cx="50" cy="50" r="45" />
                <circle cx="50" cy="50" r="45" pathLength={1} className="holds-share" />
                {month.settledOn && <path d={TICK_PATH} />}
              </svg>
              <div>
                <h2>{monthTitle(month.key)}</h2>
                {month.settledOn ? (
                  <p>
                    Returned to your bank on {longDate(month.settledOn)}. Google's final figure was{" "}
                    {inr(month.earned)}, the same as the daily estimates.
                  </p>
                ) : (
                  <p>
                    {days > 0
                      ? `${days} of ${month.length} days counted.`
                      : `Counting starts with your earnings on ${shortDate(account.firstEarningDay)}.`}{" "}
                    Comes back after Google pays, around {longDate(running.googlePays)}.
                  </p>
                )}
              </div>
              <p className="holds-sum">
                {inr(month.held)}
                <small>{month.settledOn ? "Returned" : "Held"}</small>
              </p>
            </li>
          );
        })}
      </ul>
    </>
  );
}
