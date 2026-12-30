import type { Metadata } from "next";
import type { ReactNode } from "react";
import { signOut } from "@/app/actions";
import { Logo } from "@/components/Logo";
import "./setup.css";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function SetupLayout({ children }: { children: ReactNode }) {
  return (
    <div className="setup">
      <header>
        <Logo />
        <form action={signOut}>
          <button className="quiet-button">Sign out</button>
        </form>
      </header>
      {children}
    </div>
  );
}
