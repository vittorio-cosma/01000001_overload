import type { Metadata, Viewport } from "next";
import { Literata, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { story } from "@/story.config";

const serif = Literata({ variable: "--font-serif", subsets: ["latin"], display: "swap" });
const sans = Geist({ variable: "--font-sans", subsets: ["latin"], display: "swap" });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(story.url),
  title: { default: story.title, template: `%s · ${story.title}` },
  description: story.description,
  applicationName: story.title,
  authors: [{ name: story.author }],
  creator: story.author,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: story.title,
    title: story.title,
    description: story.description,
    url: story.url,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: story.title,
    description: story.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  // The mobile browser chrome follows the OS scheme until the reader picks a
  // theme; the boot script below then paints the saved/OS theme before paint.
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f0e8" },
    { media: "(prefers-color-scheme: dark)", color: "#14161a" },
  ],
};

// Apply the reader's saved settings before first paint (no theme flash). With
// no saved theme, honour the OS colour scheme so a dark-mode visitor doesn't
// get flashed a light page. We only set the attribute — we never persist, so an
// explicit choice later still wins.
const BOOT = `(function(){try{var H=document.documentElement,S=JSON.parse(localStorage.getItem('faraday')||'{}');var t=S.theme||(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');H.dataset.theme=t;if(S.font)H.dataset.font=S.font;if(S.width)H.dataset.width=S.width;if(S.fs)H.style.setProperty('--fs',Number(S.fs).toFixed(2)+'rem');if(S.lh)H.style.setProperty('--lh',String(S.lh));}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-font="serif"
      data-width="normal"
      className={`${serif.variable} ${sans.variable} ${mono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <a href="#main" className="skip">
          Skip to text
        </a>
        {children}
      </body>
    </html>
  );
}
