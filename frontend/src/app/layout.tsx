import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ContractAI — AI-Powered FIDIC Contract Analysis",
  description:
    "Analyze FIDIC construction contracts with AI agents. Detect hidden risks, clause inconsistencies, regulatory gaps, and cost anomalies in seconds.",
  keywords: [
    "FIDIC",
    "contract analysis",
    "AI",
    "construction",
    "risk detection",
    "legal tech",
    "Red Book",
    "Yellow Book",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
