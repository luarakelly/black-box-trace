import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

import { Aside, Button, Input, Stack, Text, useToggle } from "@luarakelly/intrinsic-ui";
import { ChevronDown, Search } from "lucide-react";

export type SearchController = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
};

export type SidebarProps = {
  // stats
  totalCount: number;
  countLabel?: string; // "post", "project", etc.

  search?: SearchController;

  // tags
  allTags: string[];
  activeTags: string[];
  tagsLabel?: string;
  onTagToggle: (tag: string) => void;
  onClearTags?: () => void;
  /** filters set in the extension slot (e.g. a status other than All), counted on the mobile toggle */
  extraActiveFilters?: number;
  /** on a sheet of paper, the labels on strips of tape and the chips as paper tiles (the blog, the projects page) */
  paper?: boolean;

  // extension slot
  children?: React.ReactNode;
};

/** chip lists wrap like text up to this many rows, then scroll sideways instead of growing taller */
const MAX_CHIP_ROWS = 3;

/**
 * Chips that wrap normally while they fit in MAX_CHIP_ROWS rows. When they would need more, the row of chips
 * gets just wide enough to fit in that many rows, and scrolls sideways (global.css .chip-scroller).
 * `fitKey` changes when the chips do, so they are measured again.
 */
function ChipRows({ children, fitKey }: { children: ReactNode; fitKey: string }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    const rows = () => new Set(Array.from(inner.children, (c) => (c as HTMLElement).offsetTop)).size;
    let lastWidth = -1;
    const fit = () => {
      const available = outer.clientWidth;
      if (available === lastWidth) return; // only a change of width can change the rows
      lastWidth = available;
      inner.style.width = "";
      let width = available;
      for (let i = 0; rows() > MAX_CHIP_ROWS && i < 60; i++) {
        width = Math.ceil(width * 1.08);
        inner.style.width = `${width}px`;
      }
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(outer);
    return () => observer.disconnect();
  }, [fitKey]);

  return (
    <div ref={outerRef} className="chip-scroller">
      <div ref={innerRef} className="chip-rows">{children}</div>
    </div>
  );
}

export function Sidebar({
  totalCount,
  countLabel = "item",

  search,

  allTags,
  activeTags,
  tagsLabel = "TAGS",
  onTagToggle,
  onClearTags,
  extraActiveFilters = 0,
  paper = false,

  children,
}: SidebarProps) {
  // On narrow screens the filters fold away behind a toggle (global.css hides them while closed);
  // side by side they are always shown and the toggle is hidden.
  const [open, { toggle }] = useToggle(false);
  const filtersId = useId();
  const activeCount = activeTags.length + extraActiveFilters;

  return (
    // sticky: stays in view under the site header (global.css adds the gap and the height limit)
    <Aside sticky gap="5" className={paper ? "listing-side listing-side-paper p-2" : "listing-side p-2"}>

      {/* STATS, and the filters toggle on narrow screens */}
      <Stack direction="row" align="center" justify="space-between" gap="3" wrap="nowrap">
        {paper ? (
          <Text className="listing-count">
            <span className="text-accent">{totalCount}</span> {totalCount === 1 ? countLabel : `${countLabel}s`}
          </Text>
        ) : (
          <Text className="font-mono text-sm text-muted">
            Total:{" "}
            <span className="text-accent">{totalCount}</span>{" "}
            {totalCount === 1 ? countLabel : `${countLabel}s`}
          </Text>
        )}

        <Button
          onClick={toggle}
          aria-expanded={open}
          aria-controls={filtersId}
          className="filters-toggle filter-chip text-sm border rounded-md gap-2"
        >
          Filters{activeCount > 0 && <span className="text-accent"> ({activeCount})</span>}
          <ChevronDown size={16} aria-hidden="true" className="filters-chevron" />
        </Button>
      </Stack>

      {/* SEARCH */}
      {search && (
        <Stack gap="2">
          <label htmlFor="sidebar-search" className="sr-only">
            {search.label ?? "Search"}
          </label>

          <Stack
            direction="row"
            align="center"
            gap="2"
            wrap="nowrap"
            className="border rounded-sm px-3 py-2"
          >
            <Search size={14} className="text-muted" aria-hidden="true" />

            <Input
              id="sidebar-search"
              type="search"
              placeholder={search.placeholder ?? "Search..."}
              value={search.value}
              onChange={(e) => search.onChange(e.target.value)}
              className="font-mono text-sm"
            />
          </Stack>
        </Stack>
      )}

      {/* folded away by global.css only when the layout is narrow, so this is CSS on a plain div
          (Stack sets display inline) rather than the hidden attribute, which would apply at every width */}
      <div id={filtersId} className="listing-filters" data-open={open}>
      <Stack gap="5">
      {/* EXTENSION SLOT */}
      {children}

      {/* TAGS */}
      <Stack gap="2">
        {/* the heading, with "clear filters" on the same row, on the right */}
        <Stack direction="row" align="center" justify="space-between" gap="3" wrap="nowrap">
          <Text className={paper ? "tape text-xs" : "font-mono text-xs text-muted"}>
            {tagsLabel}
          </Text>

          {activeTags.length > 0 && onClearTags && (
            <Button
              onClick={onClearTags}
              className="font-mono text-xs text-muted"
            >
              ✕ clear filters
            </Button>
          )}
        </Stack>

        {/* at most three rows, then they scroll sideways, so the column never grows tall */}
        <ChipRows fitKey={allTags.join("|")}>
          {allTags.map((tag) => {
            const isActive = activeTags.includes(tag);

            return (
              <Button
                key={tag}
                onClick={() => onTagToggle(tag)}
                aria-pressed={isActive}
                className={[
                  "filter-chip text-sm border rounded-md",
                  isActive
                    ? "text-accent border-accent"
                    : "text-muted",
                ].join(" ")}
              >
                {tag}
              </Button>
            );
          })}
        </ChipRows>
      </Stack>
      </Stack>
      </div>

    </Aside>
  );
}