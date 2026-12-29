import { useEffect, useId, useRef, useState, type ReactNode } from "react";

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
 * One filter with many choices: a button that opens a list with a box to mark on each, as many as wanted; what fits any of them is shown. `all` is marked while nothing
 * else is, and lets go of the others. It closes with Escape, a press outside it, or when the focus goes on.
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
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  // near the lower edge of the window there is no room for the list: then the page goes to the bar first
  useEffect(() => {
    const list = open && box.current?.querySelector(".filter-list");
    if (list && list.getBoundingClientRect().bottom > window.innerHeight) box.current!.closest(".filter-bar")!.previousElementSibling!.scrollIntoView();
  }, [open]);

  const says = active.length === 0 ? all : active.length === 1 ? options.find((o) => o.value === active[0])?.label ?? all : `${active.length} ${many}`;
  return (
    <div ref={box} className="filter-menu" data-open={open || undefined}>
      <button ref={button} type="button" aria-expanded={open} aria-controls={id} data-on={active.length > 0 || undefined} onClick={() => setOpen(!open)}>
        <span className="sr-only">{label}: </span><span className="filter-says">{says}</span> <ChevronDown size={17} aria-hidden="true" />
      </button>
      <div id={id} className="filter-list" role="group" aria-label={label} hidden={!open}>
        <label><input type="checkbox" checked={active.length === 0} onChange={() => onChange([])} /> {all}</label>
        {options.map((o) => (
          <label key={o.value}>
            <input type="checkbox" checked={active.includes(o.value)} onChange={(e) => onChange(e.target.checked ? [...active, o.value] : active.filter((v) => v !== o.value))} /> {o.label}
          </label>
        ))}
      </div>
    </div>
  );
}
