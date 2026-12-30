// The payout cycle used across the front page: earned on 1 Nov, paid by YouTube on 25 Dec.

export const DAYS = 55; // 1 Nov to 25 Dec, both included
export const LAST_DAY = DAYS - 1;
export const NOVEMBER = 30;
export const DATA_LAG = 2; // YouTube's daily figure arrives about two days late

export const PAID_SHARE = 0.9;
export const HELD_SHARE = 0.05;

export function dayLabel(index: number) {
  return index < NOVEMBER ? `${index + 1} Nov` : `${index - NOVEMBER + 1} Dec`;
}

/** Morning deposits received by the morning of this day. */
export function depositsBy(index: number) {
  return Math.max(0, index - DATA_LAG + 1);
}

const rupees = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export function inr(amount: number) {
  return `₹${rupees.format(Math.round(amount))}`;
}
