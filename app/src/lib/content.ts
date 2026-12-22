// Shared content queries for the pages, so every page applies the same rules
// (drafts hidden, newest first, same slug and reading-time logic).
import { getCollection, type CollectionEntry } from "astro:content";

import { isInProgress, readingTime } from "./content-utils";

export type PostSummary = {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  readTime: number;
};

/** Published (non-draft) posts, newest first. */
export async function getPublishedPosts(): Promise<CollectionEntry<"blog">[]> {
  const posts = await getCollection("blog", ({ data }) => !data.draft);
  // same date: the later part of a series first, so the order never depends on the file system
  return posts.sort(
    (a, b) =>
      b.data.date.getTime() - a.data.date.getTime() || (b.data.part ?? 0) - (a.data.part ?? 0),
  );
}

export function toPostSummary(post: CollectionEntry<"blog">): PostSummary {
  return {
    slug: post.id,
    title: post.data.title,
    description: post.data.description,
    date: post.data.date.toISOString(),
    tags: post.data.tags,
    readTime: readingTime(post.body),
  };
}

export async function getProjects(): Promise<CollectionEntry<"projects">[]> {
  const projects = await getCollection("projects");
  return projects.sort((a, b) => b.data.startedAt.getTime() - a.data.startedAt.getTime());
}

/** The project shown on the landing page: a featured one that is in progress, else any featured one. */
export function pickFeaturedProject(
  projects: CollectionEntry<"projects">[],
): CollectionEntry<"projects"> | undefined {
  return (
    projects.find((p) => p.data.featured && isInProgress(p.data.status)) ??
    projects.find((p) => p.data.featured)
  );
}
