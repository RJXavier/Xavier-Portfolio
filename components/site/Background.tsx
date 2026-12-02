/* Fixed background: the looping liquid-chrome video, recoloured to Chrome pearl and frosted. */

import ChromeVideo from "./ChromeVideo";

export default function Background() {
  return (
    <div className="bg" aria-hidden="true">
      <div className="bg-chrome">
        <ChromeVideo variant="site" />
      </div>
      <div className="bg-frost" />
    </div>
  );
}
