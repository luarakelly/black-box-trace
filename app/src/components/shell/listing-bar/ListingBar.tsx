import { ChevronDown, Search } from "lucide-react";

export type BarSelect = {
  /** what it filters, for screen readers */
  label: string;
  /** the first choice, which filters nothing ("All projects") */
  allLabel: string;
  /** the chosen value; "" is the first choice */
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
};

/**
 * The bar above a list (the journal's articles, the projects): a search field and a few dropdowns. It stays at the
 * top of the screen while the list scrolls under it (global.css "LISTING").
 */
export function ListingBar({
  search,
  selects,
}: {
  search: { value: string; onChange: (value: string) => void; label: string };
  selects: BarSelect[];
}) {
  return (
    <div className="lbar" role="search">
      <label className="lbar-search">
        <Search size={18} aria-hidden="true" />
        <span className="sr-only">{search.label}</span>
        <input type="search" placeholder="Search" value={search.value} onChange={(e) => search.onChange(e.target.value)} />
      </label>
      {selects.map((s) => (
        <label key={s.label} className="lbar-select" data-active={s.value !== "" || undefined}>
          <span className="sr-only">{s.label}</span>
          <select value={s.value} onChange={(e) => s.onChange(e.target.value)}>
            <option value="">{s.allLabel}</option>
            {s.options.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <ChevronDown size={16} aria-hidden="true" />
        </label>
      ))}
    </div>
  );
}

/** the list's title with how many it holds, in a pill ("Found", "6 articles") */
export function ListingHead({ id, title, count, noun }: { id?: string; title: string; count: number; noun: string }) {
  return (
    <div className="lhead">
      <h2 id={id}>{title}</h2>
      <span className="lpill" role="status">{count} {noun}{count === 1 ? "" : "s"}</span>
    </div>
  );
}

/** nothing found, with a way back to the whole list */
export function ListingEmpty({ onReset, resetLabel }: { onReset: () => void; resetLabel: string }) {
  return (
    <p className="lempty">
      Nothing matches that.{" "}
      <button type="button" onClick={onReset}>{resetLabel}</button>
    </p>
  );
}
