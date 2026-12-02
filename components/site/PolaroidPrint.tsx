import { PROFILE } from "@/lib/portfolio";

// e.g. "RXR" for Raj Xavier Rozario, engraved on the frame
const INITIALS = PROFILE.name
  .split(/\s+/)
  .map((w) => w[0])
  .join("")
  .toUpperCase();

/*
 * The front of the polaroid, in polished chrome: a brushed-chrome frame, a bright bevel around
 * the photo, an engraved serial and your name etched into the bottom strip. Used by the hero
 * and the intro screen; put it inside an element with class "polaroid".
 * `developing` plays the fade-up once, like a fresh instant photo.
 */
export default function PolaroidPrint({ developing = false }: { developing?: boolean }) {
  return (
    <>
      <span className="polaroid-frame" aria-hidden="true" />
      <span className="polaroid-bevel" aria-hidden="true" />
      <span className="polaroid-window">
        {PROFILE.photo ? (
          // The photo plus two faint aqua / rose copies nudged either side: a subtle chromatic split.
          // They develop together, so the fade-up sits on the wrapper.
          <span className={`polaroid-develop${developing ? " developing" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PROFILE.photo} alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PROFILE.photo} alt="" className="polaroid-split aqua" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={PROFILE.photo} alt="" className="polaroid-split rose" aria-hidden="true" />
          </span>
        ) : (
          <span className="polaroid-empty">[ your photo ]</span>
        )}
      </span>
      <span className="polaroid-serial" aria-hidden="true">
        {INITIALS} · 2026 · 001
      </span>
      <span className="polaroid-caption" aria-hidden="true">
        {PROFILE.short} ✦ <small>&apos;26</small>
      </span>
      <span className="polaroid-sweep" aria-hidden="true" />
    </>
  );
}
