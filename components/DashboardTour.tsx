import { buildAccount } from "@/lib/account";
import { inr } from "@/lib/cycle";
import { Words } from "./Words";
import { MonthWall } from "./dashboard/MonthWall";

export function DashboardTour() {
  const account = buildAccount("usual");
  const month = account.months[0];

  const items = [
    { name: "Earned", text: "YouTube's estimate for each day", value: inr(month.earned) },
    { name: "Paid to your bank", text: "90%, every morning", value: inr(month.paid) },
    { name: "Held for you", text: "5%, returned after Google pays", value: inr(month.held) },
    { name: "Service fee", text: "5%, shown on every deposit", value: inr(month.fee) },
    { name: "Statements", text: "One each month, with an invoice for the fee" },
    { name: "Your account", text: "Your PAN, bank account and invitation" },
  ];

  return (
    <section className="tour" id="dashboard" data-scroll="pass" aria-labelledby="tour-title">
      <div className="tour-wall" data-p>
        <MonthWall
          month={month.key}
          deposits={month.deposits}
          length={month.length}
          firstDeposit={account.firstDeposit}
        />
        <p>Example figures for December. Choose a day to see its deposit.</p>
      </div>
      <div>
        <h2 id="tour-title" data-reveal>
          <Words>Your dashboard keeps count of every rupee.</Words>
        </h2>
        <dl>
          {items.map((item) => (
            <div key={item.name}>
              <dt>{item.name}</dt>
              <dd>{item.text}</dd>
              {item.value && <dd className="tour-value">{item.value}</dd>}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
