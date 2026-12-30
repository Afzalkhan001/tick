"use client";

import type { MouseEvent, ReactNode } from "react";

/** Goes back up to the top and puts the cursor in the code field. */
export function EnterCode({ children, className }: { children: ReactNode; className?: string }) {
  function go(event: MouseEvent) {
    const field = document.getElementById("code");
    if (!field) return;
    event.preventDefault(); // following the link would take the cursor back out of the field
    field.focus({ preventScroll: true });
    scrollTo({ top: 0 });
  }

  return (
    <a href="#door" className={className} onClick={go}>
      {children}
    </a>
  );
}
