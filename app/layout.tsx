import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource/zen-dots";
import "@fontsource/nunito/400.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/800.css";
import "@fontsource/silkscreen";
import "@fontsource/vt323"; // flip phone screen in the contact section
import "@fontsource/caveat/600.css"; // handwriting on the hero polaroid
import "./globals.css";

export const metadata: Metadata = {
  title: "xavier. | Raj Xavier Rozario",
  description:
    "Portfolio of Xavier Rozario, IT and data graduate: projects, skills, certifications and experience.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#8fd3f7" };

// Runs before the page paints: if the intro was already played this session, hide it straight away.
const introCheck = `try{if(sessionStorage.getItem("xavier-intro-seen")==="1")document.documentElement.classList.add("intro-seen")}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introCheck }} />
        {/* Without JavaScript: skip the intro, show everything that would normally animate in, and hide the
            flip phone (it can't open or send without scripts; the email / GitHub / LinkedIn links beside it still work). */}
        <noscript>
          <style>{`.intro{display:none}.reveal{opacity:1;transform:none}.contact-phone{display:none}`}</style>
        </noscript>
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
