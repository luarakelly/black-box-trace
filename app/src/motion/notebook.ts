import { tr } from "../lib/i18n";

/**
 * My path is an open notebook (MyPath in components/portfolio/About.tsx, styles/notebook.css). It is scrolled sideways, by touch, by a trackpad, with the arrow keys or with
 * a press on its left or right side, and the scroll turns the page: --p goes from one page to the next, and the CSS turns the paper by it. On a wide screen two pages lie side by side and
 * one leaf turns; on a phone the pages turn one by one. With reduced motion a page is just the next one. Without this script, and on paper, all the pages stand open.
 */
export function openNotebook() {
  const notebook = document.querySelector<HTMLElement>(".notebook");
  if (!notebook) return;
  const scroller = notebook.querySelector<HTMLElement>(".nb-scroll")!;
  const [back, on] = notebook.querySelectorAll<HTMLButtonElement>(".nb-arrow");
  const count = notebook.querySelector<HTMLElement>(".nb-count")!;
  const pages = notebook.querySelectorAll<HTMLElement>(".nb-page");
  const wide = matchMedia("(min-width: 60rem)");
  const calm = !document.documentElement.classList.contains("motion");
  const last = () => (wide.matches ? 2 : pages.length) - 1;
  const now = () => Math.min(last(), Math.max(0, Math.round(scroller.scrollLeft / scroller.clientWidth)));
  let running = 0;

  function follow() {
    const p = scroller.scrollLeft / scroller.clientWidth;
    notebook!.style.setProperty("--p", String(calm ? Math.round(p) : Math.round(p * 1000) / 1000));
    const at = now();
    // an arrow that has nowhere to go leaves the focus to the other one
    const held = document.activeElement;
    back.disabled = at === 0;
    on.disabled = at === last();
    if (held === back && back.disabled) on.focus({ preventScroll: true });
    if (held === on && on.disabled) back.focus({ preventScroll: true });
    // a link on a page that is turned away or covered is not a stop for the Tab key
    pages.forEach((page, n) => {
      const open = wide.matches ? Math.floor(n / 2) === at : n === at;
      page.querySelectorAll("a").forEach((a) => { a.tabIndex = open ? 0 : -1; });
    });
    const text = tr("Page {n} of {all}", { n: at + 1, all: last() + 1 });
    if (count.textContent !== text) count.textContent = text;
  }

  /** the arrow is seen when the notebook comes, and again for a moment when a page turns; under the mouse it stays (the CSS does that) */
  let hide = 0;
  function showArrows(time = 1800) {
    notebook!.dataset.arrows = "";
    clearTimeout(hide);
    hide = window.setTimeout(() => delete notebook!.dataset.arrows, time);
  }

  /** a page takes about a second to turn, slower than the browser's own smooth scroll */
  function turnTo(n: number) {
    const to = Math.min(last(), Math.max(0, n)) * scroller.clientWidth;
    cancelAnimationFrame(running);
    if (calm) return scroller.scrollTo({ left: to, behavior: "instant" });
    const from = scroller.scrollLeft;
    const start = performance.now();
    scroller.style.scrollSnapType = "none";
    const step = (t: number) => {
      const x = Math.min(1, (t - start) / 1000);
      const eased = x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2;
      scroller.scrollTo({ left: from + (to - from) * eased, behavior: "instant" });
      if (x < 1) running = requestAnimationFrame(step);
      else stop();
    };
    running = requestAnimationFrame(step);
  }
  const stop = () => { cancelAnimationFrame(running); scroller.style.scrollSnapType = ""; };

  /** once, when the notebook has come in: the page lifts a little, to show that it turns */
  function lift() {
    const start = performance.now();
    const step = (t: number) => {
      const x = (t - start) / 1100;
      if (scroller.scrollLeft > 0 || x >= 1) return follow();
      notebook!.style.setProperty("--p", String(0.12 * Math.sin(Math.PI * Math.max(0, x)) ** 2));
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  notebook.dataset.live = "";
  scroller.addEventListener("scroll", () => { follow(); showArrows(); }, { passive: true });
  // once, when enough of the notebook is seen: the arrow beats and goes
  new IntersectionObserver(([e], seen) => {
    if (!e.isIntersecting) return;
    seen.disconnect();
    notebook.dataset.beat = "";
    showArrows(2600);
  }, { threshold: 0.35 }).observe(notebook);
  // a press on the left side of the notebook goes back, on the right side on, like in a book; the middle of a phone's page is for reading
  const side = (e: MouseEvent) => {
    if ((e.target as Element).closest("a, button")) return 0;
    const box = scroller.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const n = x < 1 / 3 ? -1 : x > 2 / 3 ? 1 : 0;
    return now() + n < 0 || now() + n > last() ? 0 : n;
  };
  scroller.addEventListener("click", (e) => {
    const n = side(e);
    if (n && getSelection()?.isCollapsed !== false) turnTo(now() + n);
  });
  scroller.addEventListener("mousemove", (e) => { scroller.style.cursor = side(e) ? "pointer" : ""; }, { passive: true });
  // a hand on it takes over from the turning page
  for (const type of ["pointerdown", "wheel"]) scroller.addEventListener(type, stop, { passive: true });
  scroller.addEventListener("keydown", (e) => {
    const n = { ArrowRight: now() + 1, ArrowLeft: now() - 1, Home: 0, End: last() }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    turnTo(n);
  });
  back.addEventListener("click", () => turnTo(now() - 1));
  on.addEventListener("click", () => turnTo(now() + 1));
  wide.addEventListener("change", () => { scroller.scrollTo({ left: 0, behavior: "instant" }); follow(); });
  notebook.addEventListener("animationend", (e) => { if (e.animationName === "slide-open") lift(); });
  addEventListener("beforeprint", () => delete notebook.dataset.live);
  addEventListener("afterprint", () => { notebook.dataset.live = ""; });
  follow();
}
