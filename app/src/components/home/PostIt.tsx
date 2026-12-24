import { ArrowUpRight } from "lucide-react";

import type { PostSummary } from "../../lib/content";
import { formatDate } from "../../lib/content-utils";

/**
 * An article on a wide sticky note, like the ones over the desk: the date and read time on the left, the title,
 * and an arrow. Render it inside a list (<ul>/<List>): it is an <li>.
 */
export function PostIt({ post }: { post: PostSummary }) {
  return (
    <li className="postit">
      <a href={`/blog/${post.slug}`}>
        <span className="postit-when">
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span>{post.readTime} min read</span>
        </span>
        <span className="postit-title">{post.title}</span>
        <ArrowUpRight className="postit-arrow" size={18} aria-hidden="true" />
      </a>
    </li>
  );
}
