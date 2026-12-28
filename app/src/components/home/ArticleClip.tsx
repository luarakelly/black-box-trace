import { ArrowUpRight } from "lucide-react";

import type { PostSummary } from "../../lib/content";
import { formatDate } from "../../lib/content-utils";

/**
 * An article on the home page, as a clipping torn from a newspaper: its tags over a rule, the date and read time
 * on the left, the title and an arrow. Render it inside a list: it is an <li>.
 */
export function ArticleClip({ post }: { post: PostSummary }) {
  return (
    <li className="clip">
      <a href={`/blog/${post.slug}`}>
        {post.tags.length > 0 && <span className="clip-tags">{post.tags.slice(0, 3).join(" · ")}</span>}
        <span className="clip-row">
          <span className="clip-when">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span>{post.readTime} min read</span>
          </span>
          <span className="clip-title">{post.title}</span>
          <ArrowUpRight className="clip-arrow" size={18} aria-hidden="true" />
        </span>
      </a>
    </li>
  );
}
