import { useEffect } from "react";

/**
 * Lets things come in as they are scrolled to: each element matching `selector` gets the class `is-in` once,
 * when it first shows (global.css "MOTION" animates it). Only while html.motion is set (BaseLayout sets it
 * before the first paint unless the visitor prefers reduced motion); otherwise everything shows at once.
 * Renders nothing: an island for the behaviour alone.
 */
export default function RevealOnScroll({ selector }: { selector: string }) {
  useEffect(() => {
    const items = document.querySelectorAll(selector);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          // already scrolled past counts as seen too
          if (!e.isIntersecting && e.boundingClientRect.top > 0) continue;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.12 },
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [selector]);

  return null;
}
