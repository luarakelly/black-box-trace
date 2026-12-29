// Shared content queries for the pages, so every page applies the same rules
// (drafts hidden, newest first, same slug and reading-time logic).
import type { ProjectCardData } from "../components/projects/ProjectsCard";
import { getCollection, type CollectionEntry } from "astro:content";

import { isInProgress, readingTime } from "./content-utils";

export type PostSummary = {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  readTime: number;
  /** the project it belongs to (a projects slug), if any */
  project?: string;
  /** its number, when it is part of a series */
  part?: number;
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
    project: post.data.project,
    part: post.data.part,
  };
}

/** The projects that have published posts, as filter options for the blog: slug and title. */
export async function getProjectsWithPosts(): Promise<{ value: string; label: string }[]> {
  const posts = await getPublishedPosts();
  const used = new Set(posts.map((p) => p.data.project).filter(Boolean));
  return (await getProjects()).filter((p) => used.has(p.id)).map((p) => ({ value: p.id, label: p.data.title }));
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

/** What the cards and the big window show of each project, on the projects page and as examples on the services page. */
export async function getProjectCards(): Promise<ProjectCardData[]> {
  const posts = await getPublishedPosts();
  return (await getProjects()).map(({ id, data }) => {
    const related = posts.filter((post) => post.data.project === id);
    return {
      slug: id,
      title: data.title,
      description: data.description,
      value: data.value,
      context: data.context,
      result: data.result,
      story: data.story,
      status: data.status,
      stack: data.stack,
      github: data.github,
      demo: data.demo,
      video: data.video,
      relatedCount: related.length,
      // one article opens at once; several open as a list
      relatedHref: related.length === 1 ? `/blog/${related[0].id}` : related.length ? `/blog?project=${id}` : undefined,
      featured: data.featured,
      cover: data.cover,
    };
  });
}
