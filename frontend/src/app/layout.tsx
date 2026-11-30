import type { Metadata, Viewport } from "next";
import { Inter, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });

const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", display: "swap" });

const description =
  "A demonstration B2B sourcing marketplace connecting Bangladeshi manufacturers with international buyers. All data shown is sample data.";

// Vercel sets this automatically; it only affects the address of the link preview image.
const siteHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(siteHost ? `https://${siteHost}` : "http://localhost:3000"),
  title: {
    default: "Made in Six Season | Bangladesh B2B sourcing and export marketplace",
    template: "%s | Made in Six Season",
  },
  description,
  applicationName: "Made in Six Season",
  // A client demonstration should not be indexed as a real business.
  robots: { index: false, follow: false },
  openGraph: { title: "Made in Six Season", description, type: "website" },
};

export const viewport: Viewport = {
  themeColor: "#042b23",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`} data-scroll-behavior="smooth">
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
