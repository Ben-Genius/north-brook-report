import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "North-Brook — Board Report Q3 2026",
  description: "Nine months to 30 September 2026 against 2025 and against 30 June 2026 — presented by the CFO to the board.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
