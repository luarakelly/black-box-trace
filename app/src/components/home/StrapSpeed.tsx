import { useEffect } from "react";

/** how much faster the strap rolls while the page scrolls, at most, and how quickly it calms down again */
const MAX_RATE = 5;
const SETTLE = 0.06;

/**
 * Makes the strap of tools (ToolsStrap, [data-strap]) roll faster while the page scrolls, then calm down.
 * Renders nothing: an island for the behaviour alone, so the strap itself stays plain HTML.
 */
export default function StrapSpeed() {
  useEffect(() => {
    const anims = [...document.querySelectorAll("[data-strap]")].flatMap((strap) => strap.getAnimations());
    if (!anims.length) return; // reduced motion: nothing rolls
    let last = window.scrollY;
    let rate = 1;
    let raf = 0;
    const settle = () => {
      rate += (1 - rate) * SETTLE;
      anims.forEach((anim) => { anim.playbackRate = rate; });
      raf = Math.abs(rate - 1) > 0.02 ? requestAnimationFrame(settle) : 0;
    };
    const onScroll = () => {
      rate = Math.min(MAX_RATE, rate + Math.abs(window.scrollY - last) / 90);
      last = window.scrollY;
      if (!raf) raf = requestAnimationFrame(settle);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
