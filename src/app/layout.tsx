import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TalkLoom",
  description: "Unified Aero & Liquid Glass Social Platform",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
