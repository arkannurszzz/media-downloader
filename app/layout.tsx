import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "./i18n/LanguageContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Universal Video Downloader - Download from YouTube, TikTok, Instagram, Facebook, Twitter",
  description: "Download videos from YouTube, TikTok, Instagram, Facebook, Twitter/X and more. Free, fast, and easy to use. Support multiple qualities and formats. Download Unduh video dari YouTube, TikTok, Instagram, Facebook, Twitter.",
  keywords: ["video downloader", "youtube downloader", "tiktok downloader", "instagram downloader", "facebook downloader", "twitter downloader", "download video", "unduh video", "free video downloader"],
  authors: [{ name: "Video Downloader" }],
  openGraph: {
    title: "Universal Video Downloader",
    description: "Download videos from YouTube, TikTok, Instagram, Facebook, Twitter/X and more platforms",
    type: "website",
    locale: "id_ID",
    alternateLocale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Universal Video Downloader",
    description: "Download videos from YouTube, TikTok, Instagram, Facebook, Twitter/X",
  },
  robots: {
    index: true,
    follow: true,
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <LanguageProvider>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
