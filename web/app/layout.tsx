import type { Metadata, Viewport } from "next";
import { Literata, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { story } from "@/story.config";

const serif = Literata({ variable: "--font-serif", subsets: ["latin"], display: "swap" });
const sans = Geist({ variable: "--font-sans", subsets: ["latin"], display: "swap" });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: { default: story.title, template: `%s · ${story.title}` },
  description: story.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f4f0e8",
};

// Apply saved reader settings before first paint (no theme flash).
const BOOT = `(function(){try{var H=document.documentElement,S=JSON.parse(localStorage.getItem('faraday')||'{}');if(S.theme)H.dataset.theme=S.theme;if(S.font)H.dataset.font=S.font;if(S.width)H.dataset.width=S.width;if(S.fs)H.style.setProperty('--fs',Number(S.fs).toFixed(2)+'rem');if(S.lh)H.style.setProperty('--lh',String(S.lh));}catch(e){}})();`;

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
