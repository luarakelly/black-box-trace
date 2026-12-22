import { useEffect, useState } from "react";

/** how long the picture takes to fade into the live scene (global.css .scene-poster) */
const FADE_MS = 400;
/** set once a scene has loaded on this browser; BaseLayout turns it into html[data-scenes-seen] before paint */
export const SCENES_SEEN_KEY = "scenes-seen";

type Props = {
  ready: boolean;
  /** the scene's first frame, captured by scripts/scene-posters.mjs */
  src: string;
  /** the same frame for the phone shape of the scene, when it has one */
  tallSrc?: string;
};

/**
 * Covers a 3D scene while it loads with a still picture of its own first frame, so the space is never empty
 * and the switch to the live scene is invisible. A spinner on it says the animation is coming; it shows only
 * until a scene has loaded once on this browser (global.css hides it under html[data-scenes-seen]).
 * Rendered on the server, so both show from the first paint, before any JavaScript.
 */
export function ScenePoster({ ready, src, tallSrc }: Props) {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(SCENES_SEEN_KEY, "1");
    } catch {
      // storage blocked: the spinner simply shows again next time
    }
    const timer = setTimeout(() => setGone(true), FADE_MS);
    return () => clearTimeout(timer);
  }, [ready]);

  if (gone) return null;
  return (
    <div className="scene-poster" data-ready={ready}>
      <picture>
        {tallSrc && <source media="(max-width: 32rem)" srcSet={tallSrc} />}
        <img src={src} alt="" decoding="async" />
      </picture>
      <span className="scene-spinner" aria-hidden="true" />
      <span className="scene-spinner-label sr-only" role="status">{ready ? "" : "Loading the animation"}</span>
    </div>
  );
}
