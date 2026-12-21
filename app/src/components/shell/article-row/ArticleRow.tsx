import { ArrowUpRight } from "lucide-react";

import { List, Stack, Text } from "@luarakelly/intrinsic-ui";

import type { PostSummary } from "../../../lib/content";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/**
 * An article as a row: date and read time on the left, the title, and an arrow. With `details` it
 * also shows the description and, as a third line, the tags (the blog); without, just the title (home).
 * Render it inside a list (<ul>/<List>): it is an <li>.
 */
export function ArticleRow({ post, details = false }: { post: PostSummary; details?: boolean }) {
  return (
    <li className="article-row">
      <a href={`/blog/${post.slug}`} className="article-link">
        <Stack direction="row" gap="4" wrap="nowrap" className="py-4">
          <Stack gap="1" className="article-when font-mono text-xs no-shrink">
            <time dateTime={post.date} className="text-accent">{formatDate(post.date)}</time>
            <span className="text-muted">{post.readTime} min read</span>
          </Stack>
          <Stack gap="2" className="min-w-0 grow">
            <Text as="h3" className={details ? "font-mono article-title article-title-lg" : "font-mono text-sm article-title"}>
              {post.title}
            </Text>
            {details && (
              <>
                <Text className="text-body text-sm text-muted leading-relaxed clamp-2">{post.description}</Text>
                {post.tags.length > 0 && (
                  <List direction="row" className="tech-chips article-tags" aria-label="Tags">
                    {post.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </List>
                )}
              </>
            )}
          </Stack>
          <ArrowUpRight className="text-accent no-shrink" size={18} aria-hidden="true" />
        </Stack>
      </a>
    </li>
  );
}
