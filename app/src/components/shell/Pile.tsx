import { useRef, useState, type MouseEvent, type PointerEvent, type ReactNode } from "react";
import { tr } from "../../lib/i18n";

/** one thing in the pile: its name in the list beside it, the class that gives it its look, and what stands on it */
export type PileItem = { key: string; name: string; tone?: string; className: string; content: ReactNode };

/** how far something is dragged before it comes off */
const LOOSE = 60;

/**
 * Things pinned on top of each other in the hero of the services, the journal, the projects and about me: the others show behind the
 * top one. A click makes the top one fall and a swipe throws it off; it comes back at the bottom of the pile. The names
 * beside the pile (not on a phone) say what is in it and bring one to the top; `beside` puts something else in their place. Links and buttons on it work as anywhere.
 */
export function Pile({ items, heading, beside }: { items: PileItem[]; heading?: string; beside?: ReactNode }) {
  const [top, setTop] = useState(0);
  const [falling, setFalling] = useState<number | null>(null);
  const [fresh, setFresh] = useState(true); // nobody has touched it yet: only then does the top one come in by itself
  const pile = useRef<HTMLUListElement>(null);
  const drag = useRef<{ x: number; moved: boolean } | null>(null);

  function show(next: number, side = 0) {
    if (next === top) return;
    (pile.current?.children[top] as HTMLElement | undefined)?.style.setProperty("--side", String(side));
    setFalling(matchMedia("(prefers-reduced-motion: reduce)").matches ? null : top);
    setTop(next);
    setFresh(false);
  }
  const next = (side = 0) => show((top + 1) % items.length, side);

  // a finger pulls it along; the page still scrolls up and down (touch-action in global.css)
  function onDown(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== "mouse" && items.length > 1) drag.current = { x: e.clientX, moved: false };
  }
  function onMove(e: PointerEvent<HTMLElement>) {
    if (!drag.current) return;
    const x = e.clientX - drag.current.x;
    if (Math.abs(x) > 8) drag.current.moved = true;
    e.currentTarget.style.setProperty("--x", `${x}px`);
  }
  function onUp(e: PointerEvent<HTMLElement>) {
    if (!drag.current) return;
    const x = e.clientX - drag.current.x;
    if (e.type === "pointerup" && Math.abs(x) > LOOSE) next(Math.sign(x));
    else e.currentTarget.style.removeProperty("--x");
    if (!drag.current.moved) drag.current = null; // else the click that may follow is part of the swipe
  }
  function onClick(e: MouseEvent<HTMLElement>) {
    const swiped = drag.current?.moved;
    drag.current = null;
    if (!swiped && !(e.target as Element).closest("a, button")) next();
  }

  return (
    <>
      {beside ? <div className="pile-beside">{beside}</div> : <div className="pile-names">
        {heading && <h2 className="section-heading">{heading}</h2>}
        <ul>
          {items.map(({ key, name, tone }, i) => (
            <li key={key}><button type="button" data-tone={tone} aria-pressed={i === top} onClick={() => show(i)}>{name}</button></li>
          ))}
        </ul>
      </div>}
      <div className="pile">
        <ul ref={pile} data-fresh={fresh || undefined}>
          {items.map(({ key, tone, className, content }, i) => {
            const place = falling === i ? 0 : (i - top + items.length) % items.length;
            return (
              // the click is a shortcut: the button under the pile and the names do the same from the keyboard
              <li
                key={key}
                className={className}
                data-tone={tone}
                data-place={Math.min(place, 3)}
                data-last={place === items.length - 1 || undefined}
                data-falling={falling === i || undefined}
                inert={i !== top}
                onClick={onClick}
                onPointerDown={onDown}
                onPointerMove={onMove}
                onPointerUp={onUp}
                onPointerCancel={onUp}
                onAnimationEnd={(e) => {
                  if (falling !== i || e.target !== e.currentTarget) return;
                  e.currentTarget.style.removeProperty("--x");
                  setFalling(null);
                }}
              >
                {content}
              </li>
            );
          })}
        </ul>
        {items.length > 1 && (
          <button type="button" className="pile-next" onClick={() => next()}>
            <span className="by-mouse">{tr("Click for more")}</span><span className="by-hand">{tr("Swipe or tap for more")}</span>
            <b aria-live="polite">{top + 1} / {items.length}</b>
          </button>
        )}
      </div>
    </>
  );
}
