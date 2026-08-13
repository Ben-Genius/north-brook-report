import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "North-Brook — Board Report Q2 2026",
  description: "Q2 2026, Q1 vs Q2 and H1 2026 vs H1 2025 management reporting for the period ended 30 June 2026.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
