import { getAccount } from "@/lib/session";

export async function GET(_: Request, { params }: { params: Promise<{ month: string }> }) {
  const [account, { month: key }] = await Promise.all([getAccount(), params]);
  const month = account.months.find((m) => m.key === key && m.settledOn);
  if (!month) return new Response("Statement not found", { status: 404 });

  const rows = [
    ["Deposited on", "Earned on", "Earned", "Held", "Service fee", "Deposit", "Bank reference"],
    ...month.deposits.map((d) => [
      d.paidOn,
      d.earnedOn,
      d.earned,
      d.held,
      d.fee,
      d.paid,
      d.reference,
    ]),
    [month.settledOn, "Held amount returned", "", "", "", month.held, ""],
  ];

  return new Response(rows.map((row) => row.join(",")).join("\r\n") + "\r\n", {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tick-${month.key}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
