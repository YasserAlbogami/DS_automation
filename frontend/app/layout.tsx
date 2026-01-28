import type React from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "@/components/ui/toaster";
import { ErrorBoundary } from "@/components/error-boundary";
import "./globals.css";

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "DS Automation Tool - DSC KAU",
  description:
    "AI-powered data science automation tool for exploratory data analysis and machine learning model recommendations",
  generator: "v0.app",
  icons: {
    icon: [
      {
        url: "/dsc-logo.png",
        media: "(prefers-color-scheme: light)",
      },
      {
        url: "/dsc-logo.png",
        media: "(prefers-color-scheme: dark)",
      },
      {
        url: "/dsc-logo.png",
        type: "image/svg+xml",
      },
    ],
    apple: "/dsc-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`font-sans antialiased`}>
        <ErrorBoundary>{children}</ErrorBoundary>
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}
