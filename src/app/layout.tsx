import type { Metadata, Viewport } from "next";
import { Marcellus, Open_Sans } from "next/font/google";
import "./globals.css";

const marcellus = Marcellus({
  variable: "--font-display",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const openSans = Open_Sans({
  variable: "--font-body",
  weight: ["400", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://swarnadipa-sans-brothers.vercel.app"),
  title: "Swarnadipa — Timeless Jewelry",
  description:
    "Radiate Beauty with Swarnadipa. Exquisite jewelry collection inspired by tradition and crafted for modern elegance.",
  icons: { icon: "/icons/logomark.svg" },
  openGraph: {
    title: "Swarnadipa — Timeless Jewelry",
    description: "Exquisite jewelry collection inspired by tradition and crafted for modern elegance.",
    images: ["/images/og.jpg"],
  },
};

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${marcellus.variable} ${openSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
