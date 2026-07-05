import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SLA Sentinel — Automated SLA Breach Detection",
  description: "Agent-powered SLA breach detection, penalty calculation, and escalation for enterprise vendor contracts.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[#f8f9fb] text-[#1a1d2e] font-sans">
        {children}
      </body>
    </html>
  );
}
