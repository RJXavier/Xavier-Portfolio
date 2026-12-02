"use client";

import { scrollBehavior } from "@/lib/motion";

/* The end of the page: a glossy orb that floats you back to the top, with a faint caption. */
export default function Footer() {
  return (
    <footer className="to-top">
      <button
        type="button"
        className="up-orb"
        aria-label="Back to the top"
        onClick={() => window.scrollTo({ top: 0, behavior: scrollBehavior() })}
      >
        <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
          <path d="M12 19V6M6 11l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <p className="to-top-text" aria-hidden="true">back to the top</p>
    </footer>
  );
}
