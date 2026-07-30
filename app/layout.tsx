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
  title: "elio — stop juggling multiple apps",
  description:
    "one chat that actually does the work — calendar, tasks, docs, drive, github, web search, and more. text elio on telegram and it gets things done.",
  alternates: {
    canonical: "https://heyelio.xyz/",
  },
  openGraph: {
    title: "elio — stop juggling multiple apps",
    description:
      "one chat that actually does the work — calendar, tasks, docs, drive, github, web search, and more.",
    url: "https://heyelio.xyz",
    siteName: "elio",
    type: "website",
    images: [
      {
        url: "/og-share.png",
        width: 1901,
        height: 907,
        alt: "elio — stop juggling multiple apps. meet elio.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "elio — stop juggling multiple apps",
    description:
      "one chat that actually does the work — calendar, tasks, docs, drive, github, web search, and more.",
    images: ["/og-share.png"],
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
