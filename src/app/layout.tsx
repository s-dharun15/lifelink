import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: "LifeLink — Connecting People. Empowering Communities.",
  description:
    "A centralized community assistance, volunteer coordination, blood donor connect, and social impact platform.",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#101D32",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen flex flex-col bg-[#F4F7FB] text-[#17243A]`}>
        {children}
      </body>
    </html>
  );
}
