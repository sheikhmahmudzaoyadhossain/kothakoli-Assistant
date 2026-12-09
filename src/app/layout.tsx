import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans, Hind_Siliguri } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const hindSiliguri = Hind_Siliguri({
  variable: "--font-bengali",
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Kothakoli Meta Ads Assistant | Art & Wall Canvas Studio",
  description:
    "Gallery-inspired Meta Ads launch roadmap, Bangla & English ad copy studio, Pixel & UTM planner, and Bangladesh art buyer scaling calculator for Kothakoli.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${jakarta.variable} ${hindSiliguri.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col selection:bg-[#A67C37]/20">
        {children}
      </body>
    </html>
  );
}
