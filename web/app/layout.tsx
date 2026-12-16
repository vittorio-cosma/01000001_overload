import type { Metadata, Viewport } from "next";
import {
  Literata,
  Geist,
  Geist_Mono,
  Share_Tech_Mono,
  JetBrains_Mono,
  Silkscreen,
  Cinzel,
  Pirata_One,
  Playfair_Display,
  Cormorant_SC,
} from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { story } from "@/story.config";

const serif = Literata({ variable: "--font-serif", subsets: ["latin"], display: "swap" });
const sans = Geist({ variable: "--font-sans", subsets: ["latin"], display: "swap" });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"], display: "swap" });
// Terminal face for the Immersive HUD / boot; code face for the decode bits.
const term = Share_Tech_Mono({ variable: "--font-term", subsets: ["latin"], weight: "400", display: "swap" });
const code = JetBrains_Mono({ variable: "--font-code", subsets: ["latin"], display: "swap" });
// Pixel face for the interference layer's stamps + margin glyphs.
const pixel = Silkscreen({ variable: "--font-pixel", subsets: ["latin"], weight: "400", display: "swap" });

// Display faces for the Naiads subscription-board title — one per board "font"
// dimension (components/scenes/feed). preload:false so they're self-hosted and
// bundled but only fetched when a board actually renders a glyph (display-only),
// not render-blocking site-wide.
const boardSerif = Cinzel({ variable: "--font-board-serif", subsets: ["latin"], weight: "700", display: "swap", preload: false });
const boardFantasy = Pirata_One({ variable: "--font-board-fantasy", subsets: ["latin"], weight: "400", display: "swap", preload: false });
const boardDidone = Playfair_Display({ variable: "--font-board-didone", subsets: ["latin"], weight: "800", display: "swap", preload: false });
const boardEngraved = Cormorant_SC({ variable: "--font-board-engraved", subsets: ["latin"], weight: "600", display: "swap", preload: false });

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

// Apply the reader's saved settings before first paint (no theme/mode flash).
// Resolves all axes from the `faraday` store: themeMode (system→OS scheme),
// mode (default immersive), palette (default neutral), font/width/fs/lh. A
// legacy {theme} object is migrated in place. We only set attributes here — we
// never persist, so an explicit choice made later still wins.
const BOOT = `(function(){try{
var H=document.documentElement,S=JSON.parse(localStorage.getItem('faraday')||'{}');
if(S.theme&&!S.palette&&!S.themeMode){if(S.theme==='dark'){S.themeMode='dark';}else if(S.theme==='sepia'){S.themeMode='light';S.palette='sepia';}else{S.themeMode='light';}}
var m=S.themeMode,t=(m==='light'||m==='dark')?m:(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
H.dataset.theme=t;
H.dataset.mode=(S.mode==='faraday')?'faraday':'immersive';
var P=['neutral','phosphor','sepia','contrast','cb-deuteran','cb-tritan'];
H.dataset.palette=(P.indexOf(S.palette)>=0)?S.palette:'neutral';
if(S.font)H.dataset.font=S.font;
if(S.width)H.dataset.width=S.width;
if(S.fs)H.style.setProperty('--fs',Number(S.fs).toFixed(2)+'rem');
if(S.lh)H.style.setProperty('--lh',String(S.lh));
}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      data-theme="light"
      data-mode="immersive"
      data-palette="neutral"
      data-font="serif"
      data-width="normal"
      className={`${serif.variable} ${sans.variable} ${mono.variable} ${term.variable} ${code.variable} ${pixel.variable} ${boardSerif.variable} ${boardFantasy.variable} ${boardDidone.variable} ${boardEngraved.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
      </head>
      <body>
        <a href="#main" className="skip">
          Skip to text
        </a>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
