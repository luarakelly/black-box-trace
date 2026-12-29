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
    // the article page (see docs/writing-articles.md)
    subtitle: z.string().optional(),     // one line under the title
    series: z.string().optional(),       // articles of one series share this name...
    part: z.number().int().positive().optional(), // ...and are numbered; the next part is read next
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
    value: z.string(),            // what it gives the person who uses it: the line under the name
    context: z.string(),          // where it was made, how many we were, and what my part was
    result: z.string().optional(), // what came of it, in one line: only what is true today
    story: z.array(               // why, what I decided and what came of it: opens part by part in the details
      z.object({ title: z.string(), text: z.string() })
    ).default([]),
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
    video: z.url().optional(),   // a demo video: a link on the card, and later embedded in the details
    featured: z.boolean().default(false),
    cover: z.string().optional(),
  }),
});

// The Finnish words of the same articles and projects, in files with the same names. Dates, links and pictures come from the English ones (lib/content.ts).
const blogFi = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/fi/blog" }),
  schema: z.object({ title: z.string(), description: z.string(), subtitle: z.string().optional(), series: z.string().optional() }),
});

const projectsFi = defineCollection({
  loader: glob({ pattern: "**/*.mdx", base: "./src/content/fi/projects" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    value: z.string(),
    context: z.string(),
    result: z.string(),
    story: z.array(z.object({ title: z.string(), text: z.string() })),
  }),
});

export const collections = {
  blogFi,
  projectsFi,
  blog,
  projects,
};