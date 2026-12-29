import { lang, locale } from "./i18n";

// Pure helpers for content data (no astro:content import, so they are unit-testable).

/** Statuses that count as "in progress" everywhere on the site. */
export const IN_PROGRESS_STATUSES = ["active", "in-progress"] as const;

export function isInProgress(status: string): boolean {
  return (IN_PROGRESS_STATUSES as readonly string[]).includes(status);
}

/** Reading time in whole minutes at ~200 words/minute; never less than 1. */
/** A post's date as it is shown on the site: "14 Dec 2026", "14.12.2026". */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(locale(), { day: lang() === "fi" ? "numeric" : "2-digit", month: lang() === "fi" ? "numeric" : "short", year: "numeric" });
}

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

/** What an article needs for "what to read next". `posts` are the published ones, newest first. */
export type ReadingPost = {
  id: string;
  data: { title: string; tags: string[]; project?: string; series?: string; part?: number };
};

export type ReadingNext<P extends ReadingPost> =
  | { kind: "series"; series: string; part: number; post: P }
  | { kind: "related"; posts: P[] }
  | { kind: "next"; post: P }
  | { kind: "none" };

/**
 * What to read after `current`:
 * 1. the next part, when it belongs to a series and a later part is published;
 * 2. otherwise up to `limit` related articles: same project counts 2, each shared tag 1;
 * 3. otherwise the next article by date (the newer one, or the older one for the newest).
 */
export function readingNext<P extends ReadingPost>(posts: P[], current: P, limit = 2): ReadingNext<P> {
  const { series, part } = current.data;
  if (series && part !== undefined) {
    const later = posts
      .filter((p) => p.data.series === series && p.data.part !== undefined && p.data.part > part)
      .sort((a, b) => (a.data.part ?? 0) - (b.data.part ?? 0))[0];
    if (later) return { kind: "series", series, part: later.data.part ?? part + 1, post: later };
  }

  const tags = new Set(current.data.tags);
  const related = posts
    .map((p, i) => ({
      p,
      i,
      score:
        (current.data.project && p.data.project === current.data.project ? 2 : 0) +
        p.data.tags.filter((t) => tags.has(t)).length,
    }))
    .filter(({ p, score }) => p.id !== current.id && score > 0)
    .sort((a, b) => b.score - a.score || a.i - b.i) // most related first, then newest
    .slice(0, limit)
    .map(({ p }) => p);
  if (related.length > 0) return { kind: "related", posts: related };

  const at = posts.findIndex((p) => p.id === current.id);
  const next = posts[at - 1] ?? posts[at + 1];
  return next && next.id !== current.id ? { kind: "next", post: next } : { kind: "none" };
}
