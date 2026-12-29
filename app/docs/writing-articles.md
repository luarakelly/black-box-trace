# Writing articles

Articles live in `src/content/blog/` as `.mdx` files. They hold **content only**: the words, the data
and which kind of block each part is. How it looks lives in the article page
(`src/pages/[...lang]/blog/[slug].astro`), its components (`src/components/article/`) and
`src/styles/article.css`. Restyle those and every article follows.

## Frontmatter

```yaml
---
title: "intrinsic-ui"
subtitle: "Designing a UI library around structure, not style."   # optional, one line under the title
description: "Used in the blog list and for search engines."
date: 2026-05-11
tags: [ui-sdk, dev-tools]
project: "personal-ui-sdk"           # optional, shown in the right column
series: "Designing a Project Framework"  # optional, for articles in parts...
part: 1                                  # ...and which part this one is
draft: false
---
```

`subtitle` falls back to `description` when there is none.

## In Finnish

Every published article also has its Finnish text, in the file with the same name in `src/content/fi/blog/`. Without it
the build stops, so write both before you take away `draft: true`. The Finnish file holds only the words:

```yaml
---
title: "intrinsic-ui"
subtitle: "Käyttöliittymäkirjasto, jonka lähtökohta on rakenne, ei tyyli."   # optional
description: "Blogin listaa ja hakukoneita varten."
series: "Projektikehyksen suunnittelu"   # when the English one has a series
---
```

The date, tags, project and part come from the English file. The blocks and icons are written the same way; a link to
another article starts with `/fi/blog/`. A new tag needs its Finnish in `src/lib/i18n/fi.ts`.

## The page

Three columns: the table of contents (from the `##` and `###` headings), the article, and on the
right the related project and what to read next:

1. **the next part**, when the article has a `series` and a later `part` is published;
2. otherwise **related reading**: up to two articles of the same project or with the most tags in common;
3. otherwise simply **the next article**.

On narrower screens the right column moves under the article; on phones the contents become a
collapsed box above it.

## Plain Markdown

Headings (`##` sections, `###` sub-sections), paragraphs, lists, links, **bold**, `inline code`,
tables, `> quotes` and fenced code blocks with a language (` ```tsx `) work as usual.

**Checklists** are GFM task lists:

```md
- [x] Done
- [ ] Still to do
```

## Blocks

A block is a line starting with colons. `:::name` blocks hold Markdown and end with `:::`;
`::name` blocks are one line. A block that holds other blocks gets **more colons** than they have
(`::::compare` holding `:::side`). `[text]` is the block's title, `{key="value"}` its options.

### Comparison: problem → approach, before → after

```md
::::compare
:::side[The Problem]{tone="problem" subtitle="Starting from scratch"}
- Responsive layout
- Search logic
:::
:::side[The Approach]{tone="approach" subtitle="Build reusable foundations"}
- Layout primitives
- Shared hooks
:::
::::
```

`tone`: `problem` or `before` (items get ✕), `approach` or `after` (items get ✓). A side can also
hold a code block, for a before/after of real code.

### Layers diagram (a stack, highest first)

```md
:::layers{note="Each layer builds on the one below."}
::layer[Patterns]{icon="puzzle" items="StepItem · Dropdown · Pagination"}
::layer[Primitives]{icon="layout-grid" items="Flex · Stack · Grid"}
:::
```

Layers are numbered from the bottom (LAYER 01 is the last one listed). `icon` is optional.

### Pipeline diagram (steps in order)

```md
:::pipeline[Optional caption]
::step[Write]{icon="pen-line" items="Markdown + blocks"}
::step[Build]{icon="hammer" items="Astro renders the components"}
::step[Publish]{icon="rocket" items="Cloudflare"}
:::
```

Left to right on wide screens, top to bottom on phones.

### Cards (short points with an icon)

```md
:::cards
::card[Reusability]{icon="refresh-cw" text="Solve a problem once, never again."}
::card[Consistency]{icon="circle-check" text="Shared primitives keep layout predictable."}
:::
```

### Pull quote

```md
:::quote{cite="Optional source"}
A sentence worth standing on its own.
:::
```

### Notes

```md
:::note[Optional title]
A side remark.
:::
```

Also `:::tip` and `:::warning`.

### Figure (image with a caption)

```md
:::figure{caption="What the image shows"}
![Alt text](/blog/my-article/screenshot.webp)
:::
```


### Takeaways (numbered lessons)

```md
:::takeaways
1. **The headline.** One or two sentences explaining it.
2. **Another lesson.**
:::
```

## Icons

`icon="…"` takes any [lucide](https://lucide.dev/icons) icon name in kebab-case (`refresh-cw`,
`layout-grid`). A misspelt name stops the build with the name in the message.

## Adding a block

1. Add the component in `src/components/article/blocks/` and list it in `index.ts`.
2. Map its directive name to it in `src/lib/article/remark-article-blocks.mjs`.
3. Style it in `src/styles/article.css` (classes start with `ab-`).
4. Document it here.

An unknown `:::name` stops the build, so a typo never ships as stray text.
