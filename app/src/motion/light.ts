/**
 * The light follows the mouse a little. It starts as CSS on every page (styles/light.css): a soft pool of light on the hero's wall, and the shadows under the papers
 * go the other way. On the home page Three.js then draws the hero's shadows (stage.ts), once the page is loaded and its table stands still. When that can't start, or
 * stops, the CSS light is there as before. BaseLayout loads this only when html.motion is set; on a touch screen there is no mouse to follow, so nothing runs.
 */

/** what has a shadow that moves (light.css) */
const LIT = ".desk-hero, .list-hero, .project-card, .pf-plan, .pf-facts, .sticker";

export function followTheMouse() {
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const at = { x: 0, y: 0, tx: 0, ty: 0 }; // from the middle of the window to its edges, -1 to 1
  let lit: HTMLElement[] = [];
  let frame = 0;
  let last = 0;
  const run = (now: number) => {
    const soft = 1 - Math.exp(-Math.max(0, Math.min(100, now - last)) / 260);
    last = now;
    at.x += (at.tx - at.x) * soft;
    at.y += (at.ty - at.y) * soft;
    for (const el of lit) {
      el.style.setProperty("--light-x", at.x.toFixed(3));
      el.style.setProperty("--light-y", at.y.toFixed(3));
    }
    frame = Math.hypot(at.tx - at.x, at.ty - at.y) > 0.004 ? requestAnimationFrame(run) : 0;
  };
  const go = (x: number, y: number) => {
    at.tx = x;
    at.ty = y;
    if (frame) return;
    // only what is in the window now
    lit = [...document.querySelectorAll<HTMLElement>(LIT)].filter((el) => {
      const r = el.getBoundingClientRect();
      return r.bottom > -200 && r.top < innerHeight + 200;
    });
    last = performance.now();
    frame = requestAnimationFrame(run);
  };
  addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") go((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => go(0, 0));
}

/** Real light in the home page's hero, on a computer that can do it, after everything else. */
export function lightTheHero() {
  const hero = document.querySelector<HTMLElement>(".desk-hero");
  const { connection, deviceMemory = 8 } = navigator as { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number };
  const able = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 56.01rem)").matches && deviceMemory >= 4 && !connection?.saveData && !/2g|3g/.test(connection?.effectiveType ?? "");
  if (!hero || !able || !("WebGL2RenderingContext" in window)) return;
  const start = async () => {
    try {
      const table = hero.querySelector(".pf-scene");
      await Promise.allSettled(table?.getAnimations().map((a) => a.finished) ?? []);
      const { buildStage } = await import("./stage");
      await buildStage(hero, () => console.info("The hero is lit by CSS again."));
    } catch (e) {
      console.info("The hero keeps its CSS light:", e);
    }
  };
  const soon = () => ("requestIdleCallback" in window ? requestIdleCallback(start, { timeout: 2000 }) : setTimeout(start, 400));
  if (document.readyState === "complete") soon();
  else addEventListener("load", soon, { once: true });
}
