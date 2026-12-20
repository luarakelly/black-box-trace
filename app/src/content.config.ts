import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({
    pattern: "**/*.{md,mdx}",
    base: "./src/content/blog",
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).default([]),
    project: z.string().optional(),
    stepId: z.string().optional(),   // ← matches a step id in projects
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    // the article page (see docs/writing-articles.md)
    subtitle: z.string().optional(),     // one line under the title
    category: z.string().optional(),     // e.g. "Projects & Engineering", shown above the title
    kind: z                             // what sort of article it is, shown next to the category
      .enum(["project-retrospective", "tutorial", "experiment", "investigation", "notes"])
      .optional(),
    // not "layout": Astro reads that frontmatter field as a layout file
    format: z.enum(["essay", "case-study"]).default("essay"), // essay: one reading column; case-study: contents + wide blocks
  }),
});

const projects = defineCollection({
  loader: glob({
    pattern: "**/*.{md,mdx}",
    base: "./src/content/projects",
  }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    status: z.enum([
      "active",      // ← added, used in landing + about filtering
      "planning",
      "in-progress",
      "completed",
      "paused",
    ]),
    startedAt: z.coerce.date(),
    stack: z.array(z.string()),
    steps: z.array(               // ← added, drives progress calculation
      z.object({
        id: z.string(),           // a step is done when a published post has this stepId
        label: z.string(),        // displayed in terminal card
      })
    ).default([]),
    github: z.url().optional(),
    demo: z.url().optional(),
    featured: z.boolean().default(false),
    cover: z.string().optional(),
  }),
});

export const collections = {
  blog,
  projects,
};