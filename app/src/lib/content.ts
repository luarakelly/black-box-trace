// Shared content queries for the pages, so every page applies the same rules
// (drafts hidden, newest first, same slug and reading-time logic).
import type { ProjectCardData } from "../components/projects/ProjectsCard";
import { getCollection, getEntry, type CollectionEntry } from "astro:content";

import { isInProgress, readingTime } from "./content-utils";
import { lang, link } from "./i18n";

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

/** An article's Finnish text: the file with the same name in src/content/fi/blog. */
export async function inFinnish(post: { id: string }) {
  const found = await getEntry("blogFi", post.id);
  if (!found) throw new Error(`No Finnish for the article "${post.id}" (src/content/fi/blog)`);
  return found;
}

/** Published (non-draft) posts, newest first. */
export async function getPublishedPosts(to = lang()): Promise<CollectionEntry<"blog">[]> {
  const english = await getCollection("blog", ({ data }) => !data.draft);
  // the same articles in Finnish: their own words, the English one's date, topics and project
  const posts = to === "en" ? english : await Promise.all(english.map(async (post) => {
    const { data, body } = await inFinnish(post);
    return { ...post, body, data: { ...post.data, ...data } };
  }));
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
  const english = await getCollection("projects");
  const projects = lang() === "en" ? english : await Promise.all(english.map(async (p) => {
    const words = await getEntry("projectsFi", p.id);
    if (!words) throw new Error(`No Finnish for the project "${p.id}" (src/content/fi/projects)`);
    return { ...p, data: { ...p.data, ...words.data } };
  }));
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
      relatedHref: related.length === 1 ? link(`/blog/${related[0].id}`) : related.length ? link(`/blog?project=${id}`) : undefined,
      featured: data.featured,
      cover: data.cover,
    };
  });
}
