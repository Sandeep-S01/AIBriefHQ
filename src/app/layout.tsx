import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/src/components/Navbar";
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
  title: "AIBriefHQ - Daily AI Briefing for Builders",
  description:
    "Stop chasing AI updates. AIBriefHQ turns daily source noise into trends, prompt ideas, tool guidance, and keyword context.",
  icons: {
    icon: [{ url: "/brand/aibriefhq-icon.svg", type: "image/svg+xml" }],
    shortcut: ["/brand/aibriefhq-icon.svg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 text-slate-900">
        <Navbar />
        <main className="min-h-screen lg:pl-64">{children}</main>
      </body>
    </html>
  );
}
