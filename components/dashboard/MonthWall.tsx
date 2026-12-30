"use client";

import { type CSSProperties, useState } from "react";
import type { Deposit } from "@/lib/account";
import { inr } from "@/lib/cycle";
import { shortDate, weekday } from "@/lib/dates";
import { StatusNote } from "./StatusNote";
import "./month-wall.css";

const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** The month as a wall of days. Each fills with gold as high as the deposit it paid. */
export function MonthWall({
  month,
  deposits,
  length,
  firstDeposit,
}: {
  /** "2026-12" */
  month: string;
  deposits: Deposit[];
  length: number;
  firstDeposit: string;
}) {
  const latest = deposits.length - 1;
  const [picked, setPicked] = useState(latest);
  const at = Math.min(picked, latest);
  const chosen = deposits[at];
  const biggest = Math.max(1, ...deposits.map((d) => d.paid));
  const offset = (weekday(`${month}-01`) + 6) % 7; // the week starts on Monday

  return (
    <div className="wall" onPointerLeave={(e) => e.pointerType === "mouse" && setPicked(latest)}>
      <div className="wall-pick">
        {chosen ? (
          <>
            <strong>{inr(chosen.paid)}</strong>
            <p>
              Earned {shortDate(chosen.earnedOn)}, due {shortDate(chosen.paidOn)}
              <StatusNote status={chosen.status} />
            </p>
          </>
        ) : (
          <>
            <strong>{shortDate(firstDeposit)}</strong>
            <p>Your first deposit</p>
          </>
        )}
      </div>

      <div className="wall-grid" aria-hidden="true">
        {WEEK.map((day) => (
          <span key={day}>{day}</span>
        ))}
        {Array.from({ length }, (_, i) => {
          const d = deposits[i];
          return (
            <i
              key={i}
              data-state={d ? d.status : "ahead"}
              data-on={i === at}
              style={
                {
                  "--order": i,
                  "--h": d ? d.paid / biggest : 0,
                  gridColumnStart: i === 0 ? offset + 1 : undefined,
                } as CSSProperties
              }
              onPointerEnter={() => d && setPicked(i)}
              onPointerDown={() => d && setPicked(i)}
            >
              <b>{i + 1}</b>
            </i>
          );
        })}
      </div>

      {chosen && (
        <input
          type="range"
          className="unseen"
          min={0}
          max={latest}
          value={at}
          aria-label="Day of the month"
          aria-valuetext={`${shortDate(chosen.earnedOn)}: earned ${inr(chosen.earned)}, deposit ${inr(chosen.paid)} on ${shortDate(chosen.paidOn)}`}
          onChange={(event) => setPicked(Number(event.target.value))}
        />
      )}
    </div>
  );
}
