import { useEffect } from "react";
import { tr } from "../../../lib/i18n";

/** how long the words stay, in ms */
const SHOWN_FOR = 2500;

/**
 * A place in the footer (AppFooter) that is not open yet, [data-soon], says "Coming soon" when pressed.
 * Renders nothing: an island for the behaviour alone, so the footer itself stays plain HTML.
 */
export default function ComingSoon() {
  useEffect(() => {
    const timers = new Map<HTMLElement, number>();
    const onClick = (e: MouseEvent) => {
      const button = (e.target as Element).closest<HTMLElement>("[data-soon]");
      const words = button?.querySelector("[role=status]");
      if (!button || !words) return;
      words.textContent = tr("Coming soon");
      button.classList.add("is-soon");
      clearTimeout(timers.get(button));
      timers.set(button, window.setTimeout(() => {
        words.textContent = "";
        button.classList.remove("is-soon");
      }, SHOWN_FOR));
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      timers.forEach((t) => clearTimeout(t));
    };
  }, []);

  return null;
}
