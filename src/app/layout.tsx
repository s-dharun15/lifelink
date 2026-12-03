import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Noto_Sans_Tamil } from "next/font/google";
import "./globals.css";

const inter = Plus_Jakarta_Sans({ subsets: ["latin"] });
const tamil = Noto_Sans_Tamil({ subsets: ["tamil"] });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#13B8A6",
};

export const metadata: Metadata = {
  title: "LifeLink — Connecting People. Empowering Communities.",
  description:
    "A centralized community assistance, volunteer coordination, blood donor connect, and social impact platform.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon-192.png",
    apple: "/icon-512.png",
  },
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
