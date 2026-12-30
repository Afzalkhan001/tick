"use client";

import { type CSSProperties, type PointerEvent, useState } from "react";
import type { Deposit } from "@/lib/account";
import { inr } from "@/lib/cycle";
import { dayOfMonth, shortDate } from "@/lib/dates";
import { StatusNote } from "./StatusNote";

const STEP = 5000;

export function DepositChart({ deposits, length }: { deposits: Deposit[]; length: number }) {
  const latest = deposits.length - 1;
  const [picked, setPicked] = useState(latest);
  const at = Math.min(picked, latest);
  const chosen = deposits[at];

  const top = Math.max(...deposits.map((d) => d.paid)) * 1.06;
  const lines = Array.from({ length: Math.floor(top / STEP) }, (_, i) => (i + 1) * STEP);

  function pick(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const day = Math.floor(((event.clientX - box.left) / box.width) * length);
    setPicked(Math.max(0, Math.min(day, latest)));
  }

  return (
    <figure className="daily">
      <figcaption>
        <span>Deposit for each day earned</span>
        <span className="daily-pick">
          {shortDate(chosen.earnedOn)}: earned {inr(chosen.earned)}, deposit{" "}
          <b>{inr(chosen.paid)}</b>
          {chosen.status !== "deposited" && <StatusNote status={chosen.status} />}
        </span>
      </figcaption>
      <div className="daily-plot">
        {lines.map((value) => (
          <span
            key={value}
            className="daily-line"
            style={{ "--y": value / top } as CSSProperties}
            aria-hidden="true"
          >
            {inr(value)}
          </span>
        ))}
        <div
          className="daily-bars"
          aria-hidden="true"
          onPointerMove={pick}
          onPointerDown={pick}
          onPointerLeave={(event) => event.pointerType === "mouse" && setPicked(latest)}
        >
          {Array.from({ length }, (_, i) => {
            const d = deposits[i];
            return (
              <i
                key={i}
                data-state={d ? d.status : "ahead"}
                data-on={i === at}
                data-label={i % 7 === 0 ? i + 1 : undefined}
                style={{ "--h": d ? d.paid / top : 0 } as CSSProperties}
              />
            );
          })}
        </div>
        <input
          type="range"
          className="unseen"
          min={0}
          max={latest}
          value={at}
          aria-label="Day of the month"
          aria-valuetext={`${dayOfMonth(chosen.earnedOn)}: earned ${inr(chosen.earned)}, deposit ${inr(chosen.paid)}`}
          onChange={(event) => setPicked(Number(event.target.value))}
        />
      </div>
    </figure>
  );
}
