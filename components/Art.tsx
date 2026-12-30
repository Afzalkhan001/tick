import type { ReactNode } from "react";

/**
 * Drawn video thumbnails, one for each kind of channel. Colour on this site belongs to creators;
 * gold belongs to money.
 */
export type ArtName =
  | "kitchen"
  | "road"
  | "game"
  | "tabla"
  | "lab"
  | "cricket"
  | "phone"
  | "print";

interface Scene {
  /** The words on the thumbnail, one entry per line. */
  words: string[];
  at: [x: number, y: number];
  ink: string;
  drawing: ReactNode;
}

const DARK = "#14110a";
const PAPER = "#fff6e2";

const SCENES: Record<ArtName, Scene> = {
  kitchen: {
    words: ["1 AM", "ANDA"],
    at: [9, 38],
    ink: PAPER,
    drawing: (
      <>
        <rect x="-40" width="240" height="90" fill="#f2502e" />
        <circle cx="112" cy="46" r="60" fill="#d93a1c" />
        <rect x="142" y="38" width="40" height="13" rx="6" fill={DARK} transform="rotate(-24 112 46)" />
        <circle cx="112" cy="46" r="36" fill={DARK} />
        <circle cx="112" cy="46" r="31" fill="#2b2519" />
        <path
          d="M95 38c4-13 20-15 28-8 9 1 15 11 10 20 0 11-13 17-21 12-10 5-22-2-20-11-4-4-2-11 3-13Z"
          fill={PAPER}
        />
        <circle cx="113" cy="46" r="9" fill="#ffb51f" />
        <circle cx="110" cy="43" r="2.4" fill={PAPER} />
      </>
    ),
  },
  road: {
    words: ["SPITI,", "SOLO"],
    at: [9, 26],
    ink: PAPER,
    drawing: (
      <>
        <rect x="-40" width="240" height="90" fill="#2f5bea" />
        <circle cx="116" cy="28" r="15" fill="#ffc93c" />
        <path d="M0 66 38 34 62 54 96 20 160 68V90H0Z" fill="#17308f" />
        <path d="M96 20 84 32l8 5 6-4 8 5 4-5Z" fill={PAPER} />
        <path d="M0 74q50-16 160-8v24H0Z" fill="#0d1b57" />
        <path d="M58 90q4-9 26-12t14-9l3 0q2 7-14 12T84 90Z" fill={PAPER} />
      </>
    ),
  },
  game: {
    words: ["BOSS", "FIGHT"],
    at: [9, 38],
    ink: "#d6ff3f",
    drawing: (
      <>
        <rect x="-40" width="240" height="90" fill="#6a35e8" />
        <path d="M-40 78h240v12H-40Z" fill="#43199f" />
        <g fill={DARK}>
          <path d="M88 18h48v8h8v32h-8v8h-8v12h-8V66h-16v12h-8V66h-8v-8h-8V26h8Z" />
        </g>
        <path d="M96 34h10v10H96ZM118 34h10v10h-10Z" fill="#d6ff3f" />
        <path d="M100 52h24v6h-24Z" fill="#ff4f9a" />
      </>
    ),
  },
  tabla: {
    words: ["TABLA", "DAY 40"],
    at: [9, 26],
    ink: DARK,
    drawing: (
      <>
        <rect x="-40" width="240" height="90" fill="#ff86b9" />
        <circle cx="128" cy="38" r="33" fill="#8c1c4e" />
        <circle cx="128" cy="38" r="26" fill={PAPER} />
        <circle cx="128" cy="38" r="11" fill={DARK} />
        <circle cx="76" cy="70" r="25" fill="#8c1c4e" />
        <circle cx="76" cy="70" r="19" fill={PAPER} />
        <circle cx="79" cy="68" r="8" fill={DARK} />
      </>
    ),
  },
  lab: {
    words: ["WILL IT", "FOAM?"],
    at: [9, 38],
    ink: DARK,
    drawing: (
      <>
        <rect x="-40" width="240" height="90" fill="#35c98a" />
        <path d="M104 10h22v26l24 42q3 7-5 7H85q-8 0-5-7l24-42Z" fill={PAPER} />
        <path d="M95 52h40l15 26q3 7-5 7H85q-8 0-5-7Z" fill="#0b6b52" />
        <circle cx="106" cy="66" r="5" fill="#d6ff3f" />
        <circle cx="122" cy="73" r="4" fill="#d6ff3f" />
        <circle cx="118" cy="57" r="3" fill="#d6ff3f" />
        <rect x="100" y="6" width="30" height="7" rx="3.5" fill={DARK} />
      </>
    ),
  },
  cricket: {
    words: ["LAST", "OVER"],
    at: [9, 38],
    ink: DARK,
    drawing: (
      <>
        <rect x="-40" width="240" height="90" fill="#c8e63c" />
        <path d="M70 90 160 40v50Z" fill="#96b81c" />
        <circle cx="106" cy="42" r="27" fill="#c22a1f" />
        <path d="M90 21q17 20 8 47" fill="none" stroke={PAPER} strokeWidth="2.5" />
        <path d="M96 18q18 23 9 51" fill="none" stroke={PAPER} strokeWidth="2.5" strokeDasharray="3 3" />
        <path d="m146 4 10 6-26 46-10-6Z" fill={PAPER} />
        <path d="m119 48 13 8-20 34H95Z" fill={PAPER} />
      </>
    ),
  },
  phone: {
    words: ["WORTH", "₹9,999?"],
    at: [9, 38],
    ink: DARK,
    drawing: (
      <>
        <rect x="-40" width="240" height="90" fill="#46c8f0" />
        <rect x="94" y="8" width="50" height="100" rx="9" fill={DARK} transform="rotate(10 119 58)" />
        <g transform="rotate(10 119 58)">
          <rect x="99" y="14" width="26" height="42" rx="7" fill="#2b2b33" />
          <circle cx="112" cy="26" r="8" fill="#ff5b35" />
          <circle cx="112" cy="26" r="3.6" fill={DARK} />
          <circle cx="112" cy="45" r="8" fill={PAPER} />
          <circle cx="112" cy="45" r="3.6" fill={DARK} />
          <circle cx="134" cy="22" r="3" fill="#ffc93c" />
        </g>
      </>
    ),
  },
  print: {
    words: ["BLOCK", "PRINT"],
    at: [9, 38],
    ink: PAPER,
    drawing: (
      <>
        <rect x="-40" width="240" height="90" fill="#0d6f73" />
        {[0, 1, 2, 3].flatMap((col) =>
          [0, 1, 2].map((row) => (
            <g key={`${col}-${row}`} transform={`translate(${82 + col * 26} ${12 + row * 31})`}>
              <g fill={(col + row) % 2 ? "#ff9b2f" : PAPER}>
                <ellipse rx="4" ry="11" />
                <ellipse rx="11" ry="4" />
              </g>
              <circle r="3.4" fill="#c22a1f" />
            </g>
          )),
        )}
      </>
    ),
  },
};

/** `plain` leaves the words off and centres the drawing, for avatars and other crops. */
export function Art({ name, plain = false }: { name: ArtName; plain?: boolean }) {
  const { words, at, ink, drawing } = SCENES[name];
  return (
    <svg
      className="art"
      viewBox={plain ? "52 0 120 90" : "0 0 160 90"}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {drawing}
      {!plain &&
        words.map((line, i) => (
          <text key={line} x={at[0]} y={at[1] + i * 22} fill={ink}>
            {line}
          </text>
        ))}
    </svg>
  );
}
