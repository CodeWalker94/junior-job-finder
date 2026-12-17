import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { AppNav } from "@/components/AppNav";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Junior Job Finder",
  description: "A job finder app made for junior web developers",
};

const RootLayout = ({ children }: LayoutProps<"/">) => (
  <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
    <body className="min-h-full">
      <div className="app-shell">
        <Suspense fallback={<nav className="app-nav" aria-label="Main" />}>
          <AppNav />
        </Suspense>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </body>
  </html>
);

export default RootLayout;
