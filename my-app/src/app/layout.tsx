
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { Toaster } from "react-hot-toast";
import { TooltipProvider } from "@/components/ui/tooltip";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "KrishiHaat | Farm to Home Marketplace",
    template: "%s | KrishiHaat",
  },
  description:
    "Connect directly with verified farmers and enjoy fresh agricultural products through KrishiHaat.",
  applicationName: "KrishiHaat",
  keywords: [
    "KrishiHaat",
    "Farm to Home",
    "Agriculture",
    "Fresh Produce",
    "Bangladesh Farmers",
    "Pre-orders",
  ],
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#FAF9F6]">
        <Toaster
          position="top-right"
          reverseOrder={false}
          gutter={10}
          toastOptions={{
            duration: 3500,
            style: {
              borderRadius: "12px",
              fontSize: "14px",
              fontWeight: 500,
              padding: "12px 16px",
            },
            success: {
              iconTheme: {
                primary: "#15803D",
                secondary: "#FFFFFF",
              },
            },
            error: {
              iconTheme: {
                primary: "#DC2626",
                secondary: "#FFFFFF",
              },
            },
          }}
        />

        <TooltipProvider>
          {children}
        </TooltipProvider>
      </body>
    </html>
  );
}
