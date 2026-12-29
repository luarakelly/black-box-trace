import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { Dropdown } from "@luarakelly/intrinsic-ui";
import { ChevronDown, Search } from "lucide-react";
import { tr } from "../../../lib/i18n";

/** with fewer things than this, all of them are in sight and there is nothing to search */
export const SEARCH_FROM = 7;

type Props = {
  /** what is searched */
  what: "projects" | "articles";
  query: string;
  onQuery: (query: string) => void;
  /** everything asked for, as one text: when it changes, the page goes to the bar and the first result */
  asked: string;
  /** the filters */
  children: ReactNode;
};

/** Search and filters on one line. They stay in view while the cards scroll under them (the projects page, the journal). */
export function FilterBar({ what, query, onQuery, asked, children }: Props) {
  const top = useRef<HTMLDivElement>(null);
  const before = useRef(asked);
  useEffect(() => {
    if (before.current === asked) return;
    before.current = asked;
    top.current?.scrollIntoView(); // glides, or jumps with reduced motion (global.css)
  }, [asked]);

  return (
    <>
      <div ref={top} className="filter-top" />
      <div className="filter-bar" role="search" aria-label={tr(`Search the ${what}`)}>
        <label className="filter-search">
          <Search size={18} aria-hidden="true" />
          <span className="sr-only">{tr(`Search ${what}`)}</span>
          <input type="search" placeholder={tr("Search")} value={query} onChange={(e) => onQuery(e.target.value)} />
        </label>
        {children}
      </div>
    </>
  );
}

/**
 * One filter with many choices: intrinsic-ui's Dropdown, with a box to mark on each, as many as wanted; what fits any of them is
 * shown. `all` is marked while nothing else is, and lets go of the others. The arrows go through the list. It closes with
 * Escape, a press outside it, or when the focus goes on.
 */
export function FilterMenu({ label, all, many, active, onChange, options }: {
  label: string;
  /** "All projects" */
  all: string;
  /** after the number when more than one is chosen: "projects" */
  many: string;
  active: string[];
  onChange: (active: string[]) => void;
  options: { value: string; label: string }[];
}) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const boxes = () => [...(box.current?.querySelectorAll<HTMLInputElement>(".filter-list input") ?? [])];

  // the focus goes into the list and, when it closes, back to the button: the list is gone from the page then
  const change = (next: boolean) => {
    if (!next && boxes().includes(document.activeElement as HTMLInputElement)) button.current?.focus();
    setOpen(next);
  };

  useEffect(() => {
    const list = open && box.current?.querySelector(".filter-list");
    if (!list) return;
    boxes()[0]?.focus({ preventScroll: true });
    // near the lower edge of the window there is no room for the list: then the page goes to the bar first
    if (list.getBoundingClientRect().bottom > window.innerHeight) box.current!.closest(".filter-bar")!.previousElementSibling!.scrollIntoView();
  }, [open]);

  const onKey = (e: KeyboardEvent) => {
    const list = boxes();
    const at = list.indexOf(document.activeElement as HTMLInputElement);
    const to = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: -1 }[e.key];
    if (at < 0 || to === undefined) return;
    e.preventDefault();
    list.at(to % list.length)?.focus();
  };

  const says = active.length === 0 ? all : active.length === 1 ? options.find((o) => o.value === active[0])?.label ?? all : `${active.length} ${many}`;
  return (
    <div
      ref={box}
      className="filter-menu"
      data-open={open || undefined}
      onKeyDown={onKey}
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
    >
      <Dropdown
        open={open}
        onOpenChange={change}
        align="right"
        minWidth="100%"
        className="filter-drop"
        contentClassName="filter-list"
        style={{ position: "static" }} // the list is placed from .filter-menu, and on a phone from the whole bar
        trigger={
          <button ref={button} type="button" aria-haspopup="menu" aria-expanded={open} data-on={active.length > 0 || undefined}>
            <span className="sr-only">{label}: </span><span className="filter-says">{says}</span> <ChevronDown size={17} aria-hidden="true" />
          </button>
        }
        content={
          <div role="group" aria-label={label}>
            <label><input type="checkbox" role="menuitemcheckbox" checked={active.length === 0} onChange={() => onChange([])} /> {all}</label>
            {options.map((o) => (
              <label key={o.value}>
                <input type="checkbox" role="menuitemcheckbox" checked={active.includes(o.value)} onChange={(e) => onChange(e.target.checked ? [...active, o.value] : active.filter((v) => v !== o.value))} /> {o.label}
              </label>
            ))}
          </div>
        }
      />
    </div>
  );
}
