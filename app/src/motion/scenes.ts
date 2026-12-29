/**
 * The two things about the site's motion that CSS can't do alone (styles/motion.css has the rest). BaseLayout loads it on every page, and only when html.motion is
 * set, so a visitor who prefers less motion never gets it: everything is simply there.
 */

/** headings, cards, and the dividers between the scenes; what is in a hero comes in with the hero */
const SCENES = [
  "main :is(.section-line, .section-heading)",
  "main :is(.project-card, .clipping, .pf-plan, .steps > li, .pf-facts, .connect-photo, .connect-side, .notebook)",
  "main :is(.action-banner, .install-banner, .strap)",
].join();

/**
 * Each part of a page comes in once, when it is scrolled to; what comes in at the same moment follows one after another, as when someone pins cards on a wall.
 * Only what is still below the window waits, so nothing that was already seen disappears, and what React adds later is there at once.
 */
export function revealScenes() {
  const seen = new IntersectionObserver((entries) => {
    let turn = 0;
    for (const { target, isIntersecting, boundingClientRect } of entries) {
      const passed = boundingClientRect.bottom < 0;
      if (!isIntersecting && !passed) continue;
      seen.unobserve(target);
      const el = target as HTMLElement;
      el.classList.remove("waits");
      if (passed) continue;
      el.style.setProperty("--turn", String(turn++));
      el.classList.add(el.classList.contains("quiet") ? "fades" : "arrives");
      el.addEventListener("animationend", (e) => { if (e.target === el && !e.pseudoElement) el.classList.remove("arrives", "fades"); });
    }
  }, { rootMargin: "0px 0px -8% 0px" });

  // a pile that is still below the window (on a phone) drops its cards when it is seen
  const pile = document.querySelector<HTMLElement>(".pile");
  if (pile && pile.getBoundingClientRect().top > innerHeight * 0.8) {
    pile.classList.add("held");
    new IntersectionObserver(([e], me) => { if (e.isIntersecting) { pile.classList.remove("held"); me.disconnect(); } }, { threshold: 0.3 }).observe(pile);
  }

  for (const el of document.querySelectorAll<HTMLElement>(SCENES)) {
    if (el.closest(".list-hero, .desk-hero") || el.parentElement!.closest(".section-line, .notebook, .connect-photo, .connect-side")) continue;
    if (el.getBoundingClientRect().top < innerHeight) continue;
    // in the long lists of the journal and the projects only the first row makes an entrance; what is under it fades in
    const first = el.closest(".list-rest") && el.matches(".clipping, .project-card") ? firstOf(el) : el;
    el.classList.toggle("quiet", el.offsetTop > first.offsetTop + 40);
    el.classList.add("waits");
    seen.observe(el);
  }
}

/** the first card in the same list */
const firstOf = (el: HTMLElement) => el.closest("ul, .cards-3, .cards-2")?.querySelector<HTMLElement>(".clipping, .project-card") ?? el;

/** Where one of several is chosen (the status filter, the steps of a booking), the mark glides to the new one. The place goes to CSS as --mark-x and --mark-w. */
export function slideTheMarks() {
  document.querySelectorAll<HTMLElement>(".filter-choice, .sv-steps").forEach((group) => {
    const place = () => {
      const on = group.querySelector<HTMLElement>("[aria-pressed='true'], [aria-current]");
      if (!on) return;
      const a = on.getBoundingClientRect();
      const b = group.getBoundingClientRect();
      group.style.setProperty("--mark-x", `${a.left - b.left - group.clientLeft}px`);
      group.style.setProperty("--mark-w", `${a.width}px`);
    };
    place();
    new MutationObserver(place).observe(group, { subtree: true, attributeFilter: ["aria-pressed", "aria-current"] });
    new ResizeObserver(place).observe(group);
    group.classList.add("slides");
  });
}
