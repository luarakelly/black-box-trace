import { useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";

export type StackItem = {
  id: string;
  /** its name in the list beside the stack */
  label: string;
  /** the colour of its square in the list (the sticky notes); without it the square is a checkbox */
  swatch?: string;
};

/** how long the top card takes to fall off the pile (global.css "HERO STACK": ph-fall) */
const FALL_MS = 700;

/**
 * A page's hero on the pegboard: its words on the left (`intro`) and, on the right, a pile of cards (sticky notes,
 * photos, journal pages or project cards: `renderCard`). A click on the pile, or on "Click for more", makes the top card
 * fall off and go to the back, so the next one is on top; on a phone a swipe does it too. The list under the words
 * (`legend`) names every card, marks the one on top, and brings the one picked to the top.
 * Only the top card can be reached: the others are inert and hidden from screen readers.
 */
export function HeroStack({
  intro,
  items,
  renderCard,
  label,
  variant,
  legend = false,
  legendTitle,
  className = "",
}: {
  intro: ReactNode;
  items: StackItem[];
  renderCard: (index: number) => ReactNode;
  /** what the pile is, for screen readers */
  label: string;
  /** the kind of card: note, photo, article or project (the card's size and look in global.css) */
  variant: "note" | "photo" | "article" | "project";
  legend?: boolean;
  legendTitle?: string;
  className?: string;
}) {
  const [order, setOrder] = useState(() => items.map((_, i) => i));
  const [falling, setFalling] = useState<number | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const swipe = useRef<{ x: number; y: number; swiped: boolean } | null>(null);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const top = order[0] ?? 0;

  const next = () => {
    if (falling !== null || items.length < 2) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const toBack = (o: number[]) => [...o.slice(1), o[0]];
    if (reduced) {
      setOrder(toBack);
      return;
    }
    setFalling(top);
    timer.current = window.setTimeout(() => {
      setOrder(toBack);
      setFalling(null);
    }, FALL_MS);
  };

  const bringToTop = (i: number) => {
    window.clearTimeout(timer.current);
    setFalling(null);
    setOrder((o) => [i, ...o.filter((x) => x !== i)]);
  };

  // a click on the pile turns it, unless it was on a link or a button of the top card, or ended a swipe
  const onPileClick = (e: MouseEvent) => {
    if ((e.target as HTMLElement).closest("a, button")) return;
    if (swipe.current?.swiped) return;
    next();
  };
  const onPointerDown = (e: PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY, swiped: false };
  };
  const onPointerUp = (e: PointerEvent) => {
    const s = swipe.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - s.y)) {
      s.swiped = true;
      next();
    }
  };

  return (
    <section className={`page-hero ph ph-${variant} ${className}`}>
      <div className="page-shell ph-in">
        <div className="ph-intro">
          {intro}
          {legend && (
            <div className="ph-legend">
              {legendTitle && <p className="ph-legend-title">{legendTitle}</p>}
              <ul>
                {items.map((it, i) => (
                  <li key={it.id}>
                    <button type="button" aria-pressed={i === top} onClick={() => bringToTop(i)}>
                      <span className="ph-mark" style={it.swatch ? { background: it.swatch } : undefined} aria-hidden="true" />
                      {it.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="ph-side">
          <div
            className="ph-pile"
            role="group"
            aria-label={label}
            onClick={onPileClick}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
          >
            {items.map((it, i) => {
              const depth = order.indexOf(i);
              const isTop = depth === 0;
              return (
                <div
                  key={it.id}
                  className={`ph-card${i === falling ? " is-falling" : ""}`}
                  data-depth={Math.min(depth, 4)}
                  style={{ zIndex: items.length - depth }}
                  inert={!isTop}
                  aria-hidden={!isTop}
                >
                  {renderCard(i)}
                </div>
              );
            })}
          </div>
          <button type="button" className="ph-more" onClick={next}>
            <span className="ph-more-click">Click for more</span>
            <span className="ph-more-tap">Swipe or tap for more</span>
            <b>
              {top + 1} / {items.length}
            </b>
          </button>
        </div>
      </div>
    </section>
  );
}
