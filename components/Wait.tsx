"use client";

import { type CSSProperties, memo, useEffect, useRef, useState } from "react";
import {
  DATA_LAG,
  DAYS,
  HELD_SHARE,
  LAST_DAY,
  NOVEMBER,
  PAID_SHARE,
  dayLabel,
  depositsBy,
  inr,
} from "@/lib/cycle";
import { follow, wake, whileMoving } from "@/lib/scroll";
import { Words } from "./Words";

const days = Array.from({ length: DAYS }, (_, day) => day);
const MOST = depositsBy(LAST_DAY) * PAID_SHARE;

function story(day: number, earns: number) {
  if (day < DATA_LAG) {
    return "Earnings start on 1 Nov. YouTube's daily figure takes about two days to arrive.";
  }
  if (day < LAST_DAY) {
    const count = depositsBy(day);
    return `${count} ${count === 1 ? "deposit" : "deposits"} from Tick. YouTube hasn't paid yet.`;
  }
  return `YouTube pays November today. Tick then returns the ${inr(NOVEMBER * earns * HELD_SHARE)} it held for the month.`;
}

const Bar = memo(function Bar({ on, height, youtube }: { on: boolean; height: number; youtube?: boolean }) {
  return (
    <i
      className={youtube ? "climb-youtube" : undefined}
      data-on={on}
      style={{ "--h": height } as CSSProperties}
    />
  );
});

const Climb = memo(function Climb({ day }: { day: number }) {
  return (
    <div className="climb" aria-hidden="true">
      {days.map((d) => (
        <Bar key={d} on={d <= day} height={(depositsBy(d) * PAID_SHARE) / MOST} />
      ))}
      <Bar youtube on={day === LAST_DAY} height={NOVEMBER / MOST} />
    </div>
  );
});

/** Scrolling through this section is scrolling through the seven weeks. */
export function Wait() {
  const [day, setDay] = useState(LAST_DAY - 1);
  const [earns, setEarns] = useState(9600);
  const section = useRef<HTMLElement>(null);

  useEffect(
    () =>
      whileMoving(() => {
        let from = 0;
        let length = 1;
        // Measured only when the page changes size. Measuring on every frame is slow.
        const sizes = new ResizeObserver(() => {
          // While leaving the page, the section can go before this hears about it.
          if (!section.current) return;
          const box = section.current.getBoundingClientRect();
          const pinned = section.current.firstElementChild as HTMLElement;
          from = box.top + scrollY;
          length = Math.max(box.height - pinned.offsetHeight, 1);
          wake();
        });
        sizes.observe(document.body);
        const stop = follow(({ scroll }) => {
          // The last tenth holds on 25 Dec, when YouTube pays.
          const through = (scroll - from) / length / 0.9;
          setDay(Math.min(Math.max(Math.round(through * LAST_DAY), 0), LAST_DAY));
        });
        return () => {
          stop();
          sizes.disconnect();
          setDay(LAST_DAY - 1);
        };
      }),
    [],
  );

  const youtube = day === LAST_DAY ? NOVEMBER * earns : 0;
  const tick = depositsBy(day) * earns * PAID_SHARE;

  return (
    <section
      className="wait"
      id="wait"
      ref={section}
      data-scroll="pin"
      aria-labelledby="wait-title"
    >
      <div className="pin">
        <div className="wait-head">
          <h2 id="wait-title" data-reveal>
            <Words>The same channel, two bank accounts.</Words>
          </h2>
          <div className="earns">
            <label htmlFor="earns">
              If your channel earns <output htmlFor="earns">{inr(earns)}</output> a day
            </label>
            <input
              id="earns"
              type="range"
              min={1000}
              max={50000}
              step={100}
              value={earns}
              aria-valuetext={`${inr(earns)} a day`}
              style={{ "--fill": `${((earns - 1000) / 49000) * 100}%` } as CSSProperties}
              onChange={(event) => setEarns(Number(event.target.value))}
            />
          </div>
        </div>

        <div className="race">
          <p className="race-date">{dayLabel(day)}</p>
          <p className="race-sum" data-empty={youtube === 0}>
            <span>YouTube alone</span>
            <b>{inr(youtube)}</b>
          </p>
          <p className="race-sum" data-tick>
            <span>With Tick</span>
            <b>{inr(tick)}</b>
          </p>
          <p className="race-story">{story(day, earns)}</p>
        </div>

        <Climb day={day} />
      </div>
    </section>
  );
}
