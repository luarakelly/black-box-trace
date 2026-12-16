import { describe, expect, it } from "vitest";

import { isInProgress, projectProgress, readingTime } from "./content-utils";

describe("isInProgress", () => {
  it("treats both 'active' and 'in-progress' as in progress", () => {
    expect(isInProgress("active")).toBe(true);
    expect(isInProgress("in-progress")).toBe(true);
  });

  it("does not count other statuses", () => {
    for (const s of ["planning", "completed", "paused"]) expect(isInProgress(s)).toBe(false);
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
