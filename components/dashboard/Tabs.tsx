"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  ["/dashboard", "Today"],
  ["/dashboard/deposits", "Deposits"],
  ["/dashboard/held", "Held"],
  ["/dashboard/statements", "Statements"],
  ["/dashboard/account", "Account"],
] as const;

export function Tabs() {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label="Dashboard">
      {TABS.map(([href, label]) => {
        const here = href === "/dashboard" ? path === href : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={here ? "page" : undefined}>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
