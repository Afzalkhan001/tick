// Calendar dates as "2026-12-24" strings, so no time zone can shift a payout by a day.

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const parts = (date: string) => date.split("-").map(Number);

const utc = (date: string) => {
  const [year, month, day] = parts(date);
  return Date.UTC(year, month - 1, day);
};

export function addDays(date: string, days: number) {
  return new Date(utc(date) + days * 86_400_000).toISOString().slice(0, 10);
}

/** 0 is Sunday. */
export function weekday(date: string) {
  return new Date(utc(date)).getUTCDay();
}

export function dayOfMonth(date: string) {
  return parts(date)[2];
}

/** 24 Dec */
export function shortDate(date: string) {
  const [, month, day] = parts(date);
  return `${day} ${MONTHS[month - 1].slice(0, 3)}`;
}

/** 24 Dec 2026 */
export function longDate(date: string) {
  return `${shortDate(date)} ${parts(date)[0]}`;
}

/** December */
export function monthName(key: string) {
  return MONTHS[parts(key)[1] - 1];
}

/** December 2026 */
export function monthTitle(key: string) {
  return `${monthName(key)} ${parts(key)[0]}`;
}

export function daysInMonth(key: string) {
  const [year, month] = parts(key);
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}
