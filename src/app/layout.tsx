import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});

const description =
  "A demonstration B2B sourcing marketplace connecting Bangladeshi manufacturers with international buyers. All data shown is sample data.";

export const metadata: Metadata = {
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
  themeColor: "#04271e",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} data-scroll-behavior="smooth">
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
