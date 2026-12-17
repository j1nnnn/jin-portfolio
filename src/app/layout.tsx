import type { Metadata } from "next";
import { Geist, Geist_Mono, IBM_Plex_Sans } from "next/font/google";
import localFont from "next/font/local";
import { previewMetadata } from "@/content/previews";
import { site } from "@/content/site";
import "./globals.css";

// Archivo, cut to what the site draws: Google's latin file limited to weights 700-900 and widths
// 100-125% (90 KB to 44 KB), since the first paint waits on it (SOF-400). Need a lighter weight or
// another width? Re-cut it from the full font (fonts/README.md).
const archivo = localFont({
  src: "./fonts/archivo-latin-700-900.woff2",
  weight: "700 900",
  declarations: [{ prop: "font-stretch", value: "100% 125%" }],
  variable: "--font-archivo",
});
const plex = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-plex" });
// The drawings' label fonts. Not preloaded: no page's first paint draws them.
const geist = Geist({ subsets: ["latin"], variable: "--font-geist", preload: false });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", preload: false });
const description = `${site.identity}. ${site.subline}.`;
const preview = previewMetadata("home.png", site.name);

// GitHub Pages can't send headers, so the CSP ships as a meta tag (ADR 0001). Inline scripts and
// styles stay allowed: the static export inlines its RSC bootstrap (self.__next_f.push) with no
// per-request nonce, and the WebGL canvas sets inline styles. Fonts are self-hosted by next/font.
// A meta tag can't carry frame-ancestors, so framing is NOT blocked; that needs a real header.
// `next dev` evaluates modules with eval(), so only development allows it.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: blob:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

/** Dark (ink) unless the visitor picked light (paper) before, or the address says ?look=paper. */
const LOOK_SCRIPT = `try{var l=new URLSearchParams(location.search).get("look");if(l!=="paper"&&l!=="ink")l=localStorage.getItem("look");document.documentElement.dataset.look=l==="paper"?"paper":"ink"}catch(e){}`;

export const metadata: Metadata = {
  title: site.name,
  description,
  openGraph: { title: site.name, description, type: "website", images: [preview.image] },
  twitter: preview.twitter,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${archivo.variable} ${plex.variable} ${geist.variable} ${geistMono.variable}`}>
      <head>
        <meta httpEquiv="Content-Security-Policy" content={csp} />
      </head>
      <body>
        {/* Before the first paint, so a visitor who chose light mode never sees it flash dark. */}
        <script dangerouslySetInnerHTML={{ __html: LOOK_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
