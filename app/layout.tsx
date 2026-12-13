import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource/unbounded/400.css";
import "@fontsource/unbounded/600.css";
import "@fontsource/unbounded/800.css";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/800.css";
import "./liquid.css";

export const metadata: Metadata = {
  title: "xavier. | Raj Xavier Rozario",
  description:
    "Portfolio of Raj Xavier Rozario, software engineer, IT support and data analyst: projects, skills, certifications and experience.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff", colorScheme: "only light" };

// Runs before the page paints: skip the splash if it already played this tab session (add ?intro to replay it).
const splashCheck = `try{var q=location.search.indexOf("intro")>-1;if(q)sessionStorage.removeItem("xavier-splash-seen");if(sessionStorage.getItem("xavier-splash-seen")==="1"||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("splash-seen","entered")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: splashCheck }} />
        {/* Without JavaScript: no splash, everything visible, plain frosted panels instead of WebGL glass. */}
        <noscript>
          <style>{`.splash,.splash-back,.actor{display:none}html{overflow:auto}body{overflow:auto}main,.nav{opacity:1!important}main{transform:none!important}.hero-noscript{display:block!important}.glance-note{opacity:1!important}.glance-note path{stroke-dashoffset:0}[data-reveal],[data-reveal] *{opacity:1!important;transform:none!important}.glass{background:rgba(255,255,255,.28);backdrop-filter:blur(18px) saturate(1.5)}`}</style>
        </noscript>
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
