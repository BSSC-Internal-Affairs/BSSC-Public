import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist, Caveat, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-caveat",
  display: "swap",
});

const generalSans = localFont({
  src: [
    {
      path: "./fonts/GeneralSans-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/GeneralSans-MediumItalic.woff2",
      weight: "500",
      style: "italic",
    },
    {
      path: "./fonts/GeneralSans-Semibold.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-general-sans",
});

// viewportFit "cover" lets the mobile nav sit under the iPhone home bar using env(safe-area-inset-*).
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#593883" };

export const metadata: Metadata = {
  title: "BSSC - Binus Square Student Committee",
  description: "Together Yes We Can! Official Website of Binus Square Student Committee.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={caveat.variable}>
      <body
        suppressHydrationWarning
        className={`${generalSans.variable} ${caveat.variable} ${geistSans.variable} ${geistMono.variable} antialiased text-slate-900 bg-white`}
      >
        <div>
          {children}
        </div>
      </body>
    </html>
  );
}

