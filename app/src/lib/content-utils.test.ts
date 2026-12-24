import { describe, expect, it } from "vitest";

import { formatDate, isInProgress, projectProgress, readingNext, readingTime } from "./content-utils";

describe("isInProgress", () => {
  it("treats both 'active' and 'in-progress' as in progress", () => {
    expect(isInProgress("active")).toBe(true);
    expect(isInProgress("in-progress")).toBe(true);
  });

  it("does not count other statuses", () => {
    for (const s of ["planning", "completed", "paused"]) expect(isInProgress(s)).toBe(false);
  });
});

describe("formatDate", () => {
  it("shows the day, the short month and the year", () => {
    expect(formatDate("2026-12-14")).toBe("14 Dec 2026");
  });
});

describe("readingTime", () => {
  it("counts words separated by any whitespace, including newlines", () => {
    const body = Array.from({ length: 400 }, () => "word").join("\n");
    expect(readingTime(body)).toBe(2);
  });

  it("is at least one minute, even for empty bodies", () => {
    expect(readingTime("")).toBe(1);
    expect(readingTime(undefined)).toBe(1);
    expect(readingTime("Coming soon...")).toBe(1);
  });
});

describe("projectProgress", () => {
  const steps = [
    { id: "a", label: "A" },
    { id: "b", label: "B" },
    { id: "c", label: "C" },
    { id: "d", label: "D" },
  ];

  it("marks steps done when a post has that stepId", () => {
    const result = projectProgress(steps, ["b", undefined, "d", "not-a-step"]);
    expect(result.steps.map((s) => s.done)).toEqual([false, true, false, true]);
    expect(result.progress).toBe(50);
  });

  it("is 0 for a project without steps", () => {
    expect(projectProgress([], ["a"]).progress).toBe(0);
  });
});

describe("readingNext", () => {
  const post = (id: string, data: { tags?: string[]; project?: string; series?: string; part?: number } = {}) => ({
    id,
    data: { title: id, tags: [], ...data },
  });

  it("gives the next part of a series", () => {
    const one = post("one", { series: "S", part: 1, tags: ["x"] });
    const two = post("two", { series: "S", part: 2 });
    const other = post("other", { tags: ["x"] });
    expect(readingNext([two, other, one], one)).toEqual({ kind: "series", series: "S", part: 2, post: two });
  });

  it("falls back to related articles for the last part, project first, then shared tags", () => {
    const current = post("current", { series: "S", part: 2, project: "p", tags: ["a", "b"] });
    const sameProject = post("same-project", { project: "p" });
    const twoTags = post("two-tags", { tags: ["a", "b"] });
    const oneTag = post("one-tag", { tags: ["b"] });
    const unrelated = post("unrelated", { tags: ["z"] });
    const result = readingNext([oneTag, unrelated, current, sameProject, twoTags], current);
    expect(result).toEqual({ kind: "related", posts: [sameProject, twoTags] });
  });

  it("gives the next article by date when nothing is related", () => {
    const newest = post("newest");
    const middle = post("middle");
    const oldest = post("oldest");
    expect(readingNext([newest, middle, oldest], middle)).toEqual({ kind: "next", post: newest });
    expect(readingNext([newest, middle, oldest], newest)).toEqual({ kind: "next", post: middle });
  });

  it("has nothing when the article is the only one", () => {
    const only = post("only");
    expect(readingNext([only], only)).toEqual({ kind: "none" });
  });
});
