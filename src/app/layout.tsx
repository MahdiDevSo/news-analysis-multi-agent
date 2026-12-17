import type { Metadata, Viewport } from "next";
import { Inter, Manrope, JetBrains_Mono } from "next/font/google";

import "./globals.css";
import { Providers } from "./providers";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

const appName = "News Analysis Multi-Agent";

const appDescription =
  "An intelligent multi-agent platform for real-time news research, sentiment analysis, social media content creation, AI-powered poster generation, and automated content moderation.";

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_APP_URL
    ? new URL(process.env.NEXT_PUBLIC_APP_URL)
    : undefined,

  title: {
    default: appName,
    template: `%s | ${appName}`,
  },

  description: appDescription,

  applicationName: appName,

  keywords: [
    "AI Engineering",
    "Multi-Agent System",
    "News Analysis",
    "Artificial Intelligence",
    "AI Agents",
    "Sentiment Analysis",
    "Content Generation",
    "News Intelligence",
    "Workflow Automation",
    "Inngest",
    "OpenRouter",
  ],

  authors: [
    {
      name: "MahdiDevSo",
      url: "https://github.com/MahdiDevSo",
    },
  ],

  creator: "MahdiDevSo",
  publisher: "MahdiDevSo",
  category: "Technology",
  referrer: "strict-origin-when-cross-origin",
  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: appName,
    title: appName,
    description: appDescription,
  },

  twitter: {
    card: "summary",
    title: appName,
    description: appDescription,
  },

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,

  colorScheme: "light dark",

  themeColor: [
    {
      media: "(prefers-color-scheme: light)",
      color: "#F8FAFC",
    },
    {
      media: "(prefers-color-scheme: dark)",
      color: "#020617",
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${manrope.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
