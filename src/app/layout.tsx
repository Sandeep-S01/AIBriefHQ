import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/src/components/Navbar";
import { getSiteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/src/lib/site";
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
  metadataBase: new URL(getSiteUrl()),
  title: `${SITE_NAME} - Daily AI Briefing for Builders`,
  description: SITE_DESCRIPTION,
  icons: {
    icon: [{ url: "/brand/aibriefhq-icon.svg", type: "image/svg+xml" }],
    shortcut: ["/brand/aibriefhq-icon.svg"],
  },
  openGraph: {
    title: `${SITE_NAME} - Daily AI Briefing for Builders`,
    description: SITE_DESCRIPTION,
    url: getSiteUrl(),
    siteName: SITE_NAME,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${SITE_NAME} social preview` }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} - Daily AI Briefing for Builders`,
    description: SITE_DESCRIPTION,
    images: ["/opengraph-image"],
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
