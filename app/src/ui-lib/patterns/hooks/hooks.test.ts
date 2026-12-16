import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { usePagination } from "./usePagination";
import { useFilter } from "./useFilter";
import { useSearch } from "./useSearch";
import { useSort } from "./useSort";

const items = Array.from({ length: 10 }, (_, i) => i + 1);

describe("usePagination", () => {
  it("slices pages and moves between them", () => {
    const { result } = renderHook(() => usePagination({ items, perPage: 4 }));
    expect(result.current.totalPages).toBe(3);
    expect(result.current.paginated).toEqual([1, 2, 3, 4]);

    act(() => result.current.goNext());
    expect(result.current.page).toBe(2);
    expect(result.current.paginated).toEqual([5, 6, 7, 8]);
    expect(result.current.hasPrevious).toBe(true);
  });

  it("never goes past the first or last page", () => {
    const { result } = renderHook(() => usePagination({ items, perPage: 4 }));
    act(() => result.current.goPrevious());
    expect(result.current.page).toBe(1);
    act(() => result.current.goTo(99));
    expect(result.current.page).toBe(3);
  });

  it("keeps reset stable across renders (safe in effect dependencies)", () => {
    const { result, rerender } = renderHook(() => usePagination({ items, perPage: 4 }));
    const first = result.current.reset;
    rerender();
    expect(result.current.reset).toBe(first);
  });

  it("clamps the page when the items shrink", () => {
    const { result, rerender } = renderHook(
      ({ list }) => usePagination({ items: list, perPage: 4 }),
      { initialProps: { list: items } },
    );
    act(() => result.current.goTo(3));
    rerender({ list: items.slice(0, 2) });
    expect(result.current.page).toBe(1);
    expect(result.current.paginated).toEqual([1, 2]);
  });
});

const posts = [
  { title: "Streaming with FastAPI", tags: ["ai", "fastapi"] },
  { title: "UI SDK", tags: ["ui-sdk", "dev-tools"] },
  { title: "Local AI assistant", tags: ["ai", "ollama"] },
];

describe("useFilter", () => {
  it("AND mode keeps items that have every active value", () => {
    const { result } = renderHook(() => useFilter({ items: posts, key: "tags" }));
    act(() => result.current.toggle("ai"));
    expect(result.current.results).toHaveLength(2);
    act(() => result.current.toggle("ollama"));
    expect(result.current.results.map((p) => p.title)).toEqual(["Local AI assistant"]);
  });

  it("clear removes every active value", () => {
    const { result } = renderHook(() => useFilter({ items: posts, key: "tags" }));
    act(() => {
      result.current.toggle("ai");
      result.current.toggle("ollama");
    });
    act(() => result.current.clear());
    expect(result.current.active).toEqual([]);
    expect(result.current.results).toHaveLength(3);
  });
});

describe("useSearch", () => {
  it("matches case-insensitively in strings and arrays", () => {
    const { result } = renderHook(() => useSearch({ items: posts, keys: ["title", "tags"] }));
    act(() => result.current.setQuery("  FASTAPI "));
    expect(result.current.results.map((p) => p.title)).toEqual(["Streaming with FastAPI"]);
    act(() => result.current.setQuery("dev-tools"));
    expect(result.current.results.map((p) => p.title)).toEqual(["UI SDK"]);
  });
});

describe("useSort", () => {
  it("sorts date strings chronologically", () => {
    const rows = [{ d: "2026-05-14" }, { d: "2026-05-11" }, { d: "2026-05-18" }];
    const { result } = renderHook(() => useSort({ items: rows, defaultKey: "d", defaultDirection: "desc" }));
    expect(result.current.sorted.map((r) => r.d)).toEqual(["2026-05-18", "2026-05-14", "2026-05-11"]);
  });

  it("falls back to text order when only some values look like dates", () => {
    const rows = [{ v: "banana" }, { v: "2026-01-01" }, { v: "apple" }];
    const { result } = renderHook(() => useSort({ items: rows, defaultKey: "v" }));
    expect(result.current.sorted.map((r) => r.v)).toEqual(["2026-01-01", "apple", "banana"]);
  });
});
