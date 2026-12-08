import { Inter } from "next/font/google";

// The Figma screens are set in Inter; the rest of the site uses General Sans.
// Scope Inter to the dashboard shell and the login page so they match the design.
export const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600", "700"], display: "swap" });
