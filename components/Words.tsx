import { type CSSProperties, Fragment } from "react";

/** Wraps each word, so a heading can rise one word at a time, or light up with the scroll (`lit`). */
export function Words({ children, lit = false }: { children: string; lit?: boolean }) {
  const words = children.split(" ");
  return (
    <span className="words" style={{ "--n": words.length } as CSSProperties}>
      {words.map((word, i) => (
        <Fragment key={i}>
          <span className="word" data-p={lit || undefined} style={{ "--i": i } as CSSProperties}>
            <span>{word}</span>
          </span>
          {i < words.length - 1 && " "}
        </Fragment>
      ))}
    </span>
  );
}
