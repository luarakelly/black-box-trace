import { ArrowUpRight } from "lucide-react";

import type { PostSummary } from "../../lib/content";
import { formatDate } from "../../lib/content-utils";

/**
 * An article on the home page, on a page torn from the journal and pinned to the wall: its part in a series (or the
 * journal's name) and the date, the title, and the read time with an arrow. Render it inside a list: it is an <li>.
 */
export function JournalCard({ post, details = false }: { post: PostSummary; details?: boolean }) {
  // with details (the journal's list) an article outside a series is named by its first topic, and shows its description
  const name = post.part ? `Part ${post.part}` : details && post.tags[0] ? post.tags[0].replaceAll("-", " ") : "The Journal";
  return (
    <li className="jcard">
      <span className="peg-hook" aria-hidden="true" />
      <a href={`/blog/${post.slug}`}>
        <span className="jcard-kicker">
          <span className="jcard-name">{name}</span> · <time dateTime={post.date}>{formatDate(post.date)}</time>
        </span>
        <span className="jcard-title">{post.title}</span>
        {details && <span className="jcard-text">{post.description}</span>}
        <span className="jcard-foot">
          <span>{post.readTime} min read</span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </span>
      </a>
    </li>
  );
}
