"use client";

/*
 * Contact me: the liquid-metal heading, the email as a big liquid link, and a cluster of glass drops
 * (copy email, LinkedIn, GitHub, resume) that bob on the surface and lean toward the pointer.
 */

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import Glass from "../Glass";
import LiquidMetal from "../LiquidMetal";
import { useInViewOnce, useMagnetic } from "../ui";
import { PROFILE } from "@/lib/portfolio";

const MAILTO = `mailto:${PROFILE.email}?subject=${encodeURIComponent("Hi Xavier")}`;

const ICONS: Record<string, ReactNode> = {
  copy: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="8" y="8" width="12" height="12" rx="3" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </svg>
  ),
  check: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="M8 11v6M12 17v-6M12 13.5a2.5 2.5 0 0 1 5 0V17" />
      <circle cx="8" cy="7.8" r=".6" fill="currentColor" />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 16 16" fill="currentColor">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
    </svg>
  ),
  resume: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </svg>
  ),
};

export default function Contact() {
  const [ref, seen] = useInViewOnce<HTMLDivElement>("0px 0px -25% 0px");
  const [copied, setCopied] = useState(false);
  const copiedTimer = useRef(0);
  const drops = useRef<HTMLDivElement>(null);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopied(true);
      window.clearTimeout(copiedTimer.current);
      copiedTimer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = MAILTO;
    }
  };

  // Magnetic drops: each one leans toward the pointer when it comes close.
  useMagnetic(drops, ".drop");

  const items = [
    { id: "copy", label: copied ? "copied" : "copy email", icon: copied ? ICONS.check : ICONS.copy, onClick: copy },
    PROFILE.linkedin && { id: "linkedin", label: "linkedin", icon: ICONS.linkedin, href: PROFILE.linkedin },
    PROFILE.github && { id: "github", label: "github", icon: ICONS.github, href: PROFILE.github },
    PROFILE.resume && { id: "resume", label: "resume", icon: ICONS.resume, href: PROFILE.resume },
  ].filter(Boolean) as { id: string; label: string; icon: ReactNode; href?: string; onClick?: () => void }[];

  return (
    <section id="contact" className="section contact" data-palette="contact">
      <div className="contact-word" ref={ref}>
        <h2 className="sr-only">Contact me</h2>
        <LiquidMetal
          source={{ kind: "text", text: "contact me.", font: "Unbounded", weight: 800, height: 240 }}
          play={seen}
          tintMix={0.22}
          params={{ patternScale: 2.6 }}
        />
      </div>

      <p className="contact-lead" data-reveal>
        Open to full-time roles in software engineering, IT support and data.
        <br />
        Got a role, a project or a question? Drop me a line.
      </p>

      <a className="contact-mail" href={MAILTO} data-reveal>
        <span>{PROFILE.email}</span>
      </a>

      <div className="drops" ref={drops} data-reveal>
        {items.map((it, i) => (
          <div key={it.id} className="drop-bob" style={{ "--d": `${i * -1.3}s` } as CSSProperties}>
            <Glass
              as={it.href ? "a" : "button"}
              {...(it.href
                ? { href: it.href, target: it.id === "resume" ? undefined : "_blank", rel: "noreferrer", download: it.id === "resume" ? true : undefined }
                : { type: "button", onClick: it.onClick, "aria-live": "polite" })}
              className={`drop drop-${it.id}`}
              radius="circle"
              tint={0.3}
              warp={0.7}
              strength={1.3}
            >
              <span className="drop-icon" aria-hidden="true">
                {it.icon}
              </span>
              <span className="drop-label">{it.label}</span>
            </Glass>
          </div>
        ))}
      </div>

      <footer className="footer">
        <span>
          © {new Date().getFullYear()} {PROFILE.name}
        </span>
      </footer>
    </section>
  );
}
