import type { Metadata } from "next";
import { Instrument_Serif } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import Script from "next/script";
import "./globals.css";

const geist = GeistSans;

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-instrument-serif",
  weight: "400",
  style: "normal",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://heyelio.xyz"),
  title: "elio – Your Personal AI Companion on Telegram",
  description:
    "elio is your personal AI companion on Telegram. Set reminders, search the web, and pick up every conversation right where you left off.",
  alternates: {
    canonical: "https://heyelio.xyz/",
  },
  openGraph: {
    title: "elio – Your Personal AI Companion",
    description:
      "elio is your personal AI companion on Telegram. Set reminders, search the web, and pick up every conversation right where you left off.",
    url: "https://heyelio.xyz",
    siteName: "elio",
    type: "website",
    images: [
      {
        url: "https://heyelio.xyz/og.png",
        width: 1200,
        height: 630,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "elio – Your Personal AI Companion",
    description:
      "elio is your personal AI companion on Telegram. Set reminders, search the web, and pick up every conversation right where you left off.",
    images: ["https://heyelio.xyz/og.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geist.variable} ${instrumentSerif.variable}`}>
      <head>
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon-16x16.png"
        />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/apple-touch-icon.png"
        />
        <link rel="manifest" href="/site.webmanifest" />
        <Script id="microsoft-clarity" strategy="beforeInteractive">
          {`(function(c,l,a,r,i,t,y){
        c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
        t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
        y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
    })(window, document, "clarity", "script", "xnywe2mc08");`}
        </Script>
      </head>
      <body className={`${geist.className} antialiased`}>{children}</body>
    </html>
  );
}
