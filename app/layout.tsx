import type { Metadata, Viewport } from "next";
import { Archivo, Inter, Space_Grotesk } from "next/font/google";
import type { ReactNode } from "react";
import { MOTION_SCRIPT } from "@/lib/motion";
import "./globals.css";

// latin-ext carries the ₹ sign.
const display = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-display" });
const logo = Space_Grotesk({ subsets: ["latin"], variable: "--font-logo" });
const text = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-text" });

export const metadata: Metadata = {
  title: {
    template: "%s | Tick",
    default: "Tick: YouTube earnings, paid every morning",
  },
  description:
    "Tick puts 90% of each day's YouTube earnings in your bank two mornings later. By invitation only.",
};

export const viewport: Viewport = { colorScheme: "dark", themeColor: "#080807" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en-IN"
      className={`${display.variable} ${logo.variable} ${text.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning // the script below adds data-motion
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
