// Sample creator account. Totals match the deck: ₹8,640 for 22 Dec, ₹1,90,080 paid and
// ₹10,560 held in December, and ₹14,400 returned for November. Everyone here is made up.

import type { ArtName } from "@/components/Art";
import { DATA_LAG, HELD_SHARE } from "./cycle";
import { addDays, daysInMonth, weekday } from "./dates";

export const SCENARIOS = {
  usual: "Usual morning",
  failed: "Deposit failed",
  paused: "Payouts paused",
  fresh: "New member",
} as const;

export type Scenario = keyof typeof SCENARIOS;

export function isScenario(value: unknown): value is Scenario {
  return typeof value === "string" && Object.hasOwn(SCENARIOS, value);
}

export type DepositStatus = "deposited" | "returned" | "paused";

export interface Deposit {
  earnedOn: string;
  paidOn: string;
  earned: number;
  paid: number;
  held: number;
  fee: number;
  status: DepositStatus;
  reference: string;
  note?: string;
}

export interface Month {
  key: string;
  length: number;
  deposits: Deposit[];
  earned: number;
  /** Money that has reached the bank. */
  paid: number;
  held: number;
  fee: number;
  /** Morning payouts that are due but have not reached the bank. */
  waiting: number;
  googlePays: string;
  /** Set once Google has paid and the held amount has gone back. */
  settledOn?: string;
}

export interface Account {
  scenario: Scenario;
  today: string;
  name: string;
  channel: string;
  art: ArtName;
  bankEnding: string;
  pan: string;
  phone: string;
  tickedOn: string;
  verifiedOn: string;
  signedOn: string;
  firstEarningDay: string;
  firstDeposit: string;
  strikeOn?: string;
  /** Newest first. Always holds the running month. */
  months: Month[];
}

const TODAY = "2026-12-24";

export const PERSON = {
  name: "Kaveri Rao",
  channel: "Kaveri's Night Kitchen",
  art: "kitchen" as ArtName,
  bankEnding: "4417",
  pan: "••••••826K",
  phone: "+91 ••••• ••308",
};

/** Splits a total into uneven days. Every amount is a multiple of ₹20, so 5% is a whole rupee. */
function spread(total: number, from: string, days: number, seed: number) {
  const weights = Array.from({ length: days }, (_, i) => {
    const noise = Math.sin((i + 1) * 12.9898 * seed) * 43758.5453;
    const day = weekday(addDays(from, i));
    const weekend = day === 0 || day === 6 ? 0.24 : 0;
    return 0.84 + (noise - Math.floor(noise)) * 0.34 + weekend;
  });
  const sum = weights.reduce((a, b) => a + b, 0);
  const amounts = weights.map((w) => Math.floor((total * w) / sum / 20) * 20);
  let left = total - amounts.reduce((a, b) => a + b, 0);
  for (let i = 0; left > 0; i = (i + 1) % days) {
    amounts[i] += 20;
    left -= 20;
  }
  return amounts;
}

function deposit(earnedOn: string, earned: number): Deposit {
  const share = earned * HELD_SHARE;
  const paidOn = addDays(earnedOn, DATA_LAG);
  return {
    earnedOn,
    paidOn,
    earned,
    paid: earned - share * 2,
    held: share,
    fee: share,
    status: "deposited",
    reference: `TICK${paidOn.slice(2).replaceAll("-", "")}`,
  };
}

function month(key: string, amounts: number[], googlePays: string, settledOn?: string) {
  return {
    key,
    length: daysInMonth(key),
    deposits: amounts.map((earned, i) => deposit(addDays(`${key}-01`, i), earned)),
    googlePays,
    settledOn,
  };
}

function total(base: ReturnType<typeof month>): Month {
  const sum = (pick: (d: Deposit) => number) => base.deposits.reduce((a, d) => a + pick(d), 0);
  return {
    ...base,
    earned: sum((d) => d.earned),
    paid: sum((d) => (d.status === "deposited" ? d.paid : 0)),
    held: sum((d) => d.held),
    fee: sum((d) => d.fee),
    waiting: sum((d) => (d.status === "deposited" ? 0 : d.paid)),
  };
}

export function buildAccount(scenario: Scenario): Account {
  const person = { scenario, today: TODAY, ...PERSON };

  if (scenario === "fresh") {
    return {
      ...person,
      verifiedOn: TODAY,
      signedOn: TODAY,
      tickedOn: TODAY,
      firstEarningDay: TODAY,
      firstDeposit: addDays(TODAY, DATA_LAG),
      months: [total(month("2026-12", [], "2027-01-25"))],
    };
  }

  const october = month(
    "2026-10",
    spread(276_000, "2026-10-01", 31, 3),
    "2026-11-24",
    "2026-11-24",
  );
  const november = month(
    "2026-11",
    spread(288_000, "2026-11-01", 30, 5),
    "2026-12-23",
    "2026-12-23",
  );
  const december = month(
    "2026-12",
    [...spread(201_600, "2026-12-01", 21, 7), 9_600],
    "2027-01-25",
  );

  november.deposits[11].note = "Your bank sent it back on 14 Nov. It arrived on 15 Nov.";
  const latest = december.deposits.slice(-2);
  if (scenario === "failed") latest[1].status = "returned";
  if (scenario === "paused") for (const d of latest) d.status = "paused";

  return {
    ...person,
    verifiedOn: "2026-09-28",
    signedOn: "2026-09-29",
    tickedOn: "2026-09-29",
    firstEarningDay: "2026-10-01",
    firstDeposit: "2026-10-03",
    strikeOn: scenario === "paused" ? "2026-12-22" : undefined,
    months: [december, november, october].map(total),
  };
}
