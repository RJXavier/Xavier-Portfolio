"use client";

import { useEffect, useRef, useState } from "react";

/*
 * Looping liquid-chrome video, recoloured to the site palette.
 * The video is turned greyscale (keeping all its chrome highlights), then a palette gradient is
 * blended over it in "color" mode, so the chrome takes the palette's hues with its own light and shade.
 *
 * variant "splash" – intro: dark violet, pink and aqua, like the original splash.
 * variant "site"   – main background: light and frosted, aqua → periwinkle → rose down the screen.
 *
 * The video file is large, so it's only fetched when it will actually play:
 * - never for "reduce motion" or the browser's data saver (the container's own gradient shows instead);
 * - the "site" copy waits until the intro has gone and the browser is idle, and pauses again
 *   whenever the intro is back on screen, so the two copies never decode at the same time.
 * It plays muted and inline (so browsers allow autoplay), pauses while the tab is hidden, and
 * fades in once its first frame is ready. If it can't load, the gradient stays.
 */

const SRC = "/video/chrome-loop.mp4";

type NetworkInfo = { saveData?: boolean };

function shouldSkipVideo() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
  const conn = (navigator as Navigator & { connection?: NetworkInfo }).connection;
  return Boolean(conn?.saveData);
}

export default function ChromeVideo({ variant }: { variant: "splash" | "site" }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const [src, setSrc] = useState<string | undefined>(undefined);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Decide when (and whether) to fetch the file.
  useEffect(() => {
    if (shouldSkipVideo()) return;
    if (variant === "splash") {
      setSrc(SRC);
      return;
    }
    const html = document.documentElement;
    // Wait for a quiet moment so the first paint and the fonts aren't competing with a big download.
    let cancel = () => {};
    const load = () => {
      if ("requestIdleCallback" in window) {
        const id = window.requestIdleCallback(() => setSrc(SRC), { timeout: 2500 });
        cancel = () => window.cancelIdleCallback(id);
      } else {
        const id = setTimeout(() => setSrc(SRC), 800);
        cancel = () => clearTimeout(id);
      }
    };
    if (html.classList.contains("intro-seen")) {
      load();
      return () => cancel();
    }
    const watch = new MutationObserver(() => {
      if (!html.classList.contains("intro-seen")) return;
      watch.disconnect();
      load();
    });
    watch.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => {
      watch.disconnect();
      cancel();
    };
  }, [variant]);

  // Play / pause: hidden tab, "reduce motion" switched on mid-visit, or (for the site copy) the intro covering it.
  useEffect(() => {
    const video = ref.current;
    if (!video || !src) return;
    video.muted = true; // set on the element too: the attribute alone isn't always honoured for autoplay
    const html = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      const covered = variant === "site" && !html.classList.contains("intro-seen");
      if (reduce.matches || document.hidden || covered) video.pause();
      else video.play().catch(() => {}); // autoplay can still be refused; the gradient or first frame stays
    };
    sync();
    reduce.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    const watch = new MutationObserver(sync);
    if (variant === "site") watch.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => {
      reduce.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      watch.disconnect();
    };
  }, [src, variant]);

  return (
    <div className={`cv cv-${variant}${ready ? " cv-ready" : ""}${failed ? " cv-failed" : ""}`} aria-hidden="true">
      {src && (
        <video
          ref={ref}
          className="cv-video"
          src={src}
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          tabIndex={-1}
          onLoadedData={() => setReady(true)}
          onError={() => setFailed(true)}
        />
      )}
      <span className="cv-tint" />
    </div>
  );
}
