// Pure helpers for content data (no astro:content import, so they are unit-testable).

/** Statuses that count as "in progress" everywhere on the site. */
export const IN_PROGRESS_STATUSES = ["active", "in-progress"] as const;

export function isInProgress(status: string): boolean {
  return (IN_PROGRESS_STATUSES as readonly string[]).includes(status);
}

/** Reading time in whole minutes at ~200 words/minute; never less than 1. */
export function readingTime(body: string | undefined): number {
  const words = (body ?? "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export type ProjectStep = { id: string; label: string };

/**
 * A step is done when a published post of the project has that step's id as its stepId.
 * Returns the steps with a `done` flag and the progress percentage (0-100).
 */
export function projectProgress(
  steps: ProjectStep[],
  postStepIds: (string | undefined)[],
): { steps: (ProjectStep & { done: boolean })[]; progress: number } {
  const done = new Set(postStepIds.filter((id): id is string => Boolean(id)));
  const withDone = steps.map((s) => ({ ...s, done: done.has(s.id) }));
  const completed = withDone.filter((s) => s.done).length;
  const progress = steps.length > 0 ? Math.round((completed / steps.length) * 100) : 0;
  return { steps: withDone, progress };
}
