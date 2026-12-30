import type { Deposit } from "@/lib/account";
import { inr } from "@/lib/cycle";
import { shortDate } from "@/lib/dates";
import { StatusNote } from "./StatusNote";

// Roles are written out because the phone layout stops these being table boxes.
export function DepositTable({ deposits, caption }: { deposits: Deposit[]; caption: string }) {
  return (
    <table className="ledger" role="table">
      <caption className="unseen">{caption}</caption>
      <thead role="rowgroup">
        <tr role="row">
          <th scope="col" role="columnheader">Morning</th>
          <th scope="col" role="columnheader">Earned on</th>
          <th scope="col" role="columnheader" className="num">Earned</th>
          <th scope="col" role="columnheader" className="num">Held</th>
          <th scope="col" role="columnheader" className="num">Service fee</th>
          <th scope="col" role="columnheader" className="num">Deposit</th>
          <th scope="col" role="columnheader">Status</th>
          <th scope="col" role="columnheader">Bank reference</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {deposits.map((d) => (
          <tr key={d.earnedOn} role="row">
            <th scope="row" role="rowheader" data-cell="morning">{shortDate(d.paidOn)}</th>
            <td role="cell" data-cell="for">{shortDate(d.earnedOn)}</td>
            <td role="cell" data-cell="earned" className="num">{inr(d.earned)}</td>
            <td role="cell" data-cell="held" className="num">{inr(d.held)}</td>
            <td role="cell" data-cell="fee" className="num">{inr(d.fee)}</td>
            <td role="cell" data-cell="paid" className="num">{inr(d.paid)}</td>
            <td role="cell" data-cell="status">
              <StatusNote status={d.status} />
              {d.note && <small>{d.note}</small>}
            </td>
            <td role="cell" data-cell="reference">{d.status === "deposited" ? d.reference : "None"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
