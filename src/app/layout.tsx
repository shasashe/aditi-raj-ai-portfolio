import type { Metadata, Viewport } from "next";
import "@fontsource/shippori-mincho/400.css";
import "@fontsource/shippori-mincho/500.css";
import "@fontsource-variable/instrument-sans";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";
import Nav from "@/components/Nav";
import Effects from "@/components/Effects";
import content from "@/data/content.json";
import { siteUrl } from "@/site";

const title = "Aditi Raj — AI Engineer | Machine Learning, Generative AI, Applied Research";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: "%s — Aditi Raj" },
  description: content.profile.statement,
  authors: [{ name: content.profile.name }],
  alternates: { canonical: "./" },
  openGraph: { type: "website", title, description: content.profile.statement, siteName: content.profile.name, url: "./" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#1c0411" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body>
        <script dangerouslySetInnerHTML={{ __html: "var d=document.documentElement;d.classList.add('js');setTimeout(function(){if(!d.dataset.ready)d.classList.remove('js')},4000)" }} />
        <a href="#main" className="sr-only z-[70] bg-ink px-4 py-2 text-offwhite focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to content</a>
        <Nav />
        <main id="main">{children}</main>
        <footer className="on-dark border-t border-ink/20 bg-night text-ink">
          <div className="wrap flex flex-wrap items-center justify-between gap-4 py-8">
            <p className="meta">© {new Date().getFullYear()} Aditi Raj · Intelligence in Motion</p>
            <a href="#main" className="link meta inline-block py-2">Back to top ↑</a>
          </div>
        </footer>
        <Effects />
      </body>
    </html>
  );
}
