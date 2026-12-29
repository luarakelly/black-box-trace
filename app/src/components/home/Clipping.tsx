import type { ReactNode } from "react";

import { ArrowRight } from "lucide-react";

import type { PostSummary } from "../../lib/content";
import { formatDate } from "../../lib/content-utils";
import { link, tr } from "../../lib/i18n";

/** the part of its series, or its first topic: "ui-sdk" is "UI SDK" */
const subject = (post: PostSummary) => (post.part ? tr("Part {n}", { n: post.part }) : post.tags[0] && tr(post.tags[0].replaceAll("-", " ")).replace(/\b(ai|ui|sdk|api|ci|cd)\b/g, (w) => w.toUpperCase()));

/** "The series: the article" is a small line over the headline, and the headline */
function headline(title: string) {
  const at = title.indexOf(": ");
  return at < 0 ? { over: "", main: title } : { over: title.slice(0, at), main: title[at + 2].toUpperCase() + title.slice(at + 3) };
}

/** The front page: the paper's name, a line with the subject, the day and the length, the headline, and the first words in two columns. `Title` is its tag. */
function FrontPage({ post, Title, folded, children }: { post: PostSummary; Title: "h3" | "span"; folded?: boolean; children: ReactNode }) {
  const { over, main } = headline(post.title);
  return (
    <>
      <span className="news-name" aria-hidden="true">{tr("The Journal")}</span>
      <span className="news-line">
        <span>{subject(post)}</span>
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span>{tr("{n} min read", { n: post.readTime })}</span>
      </span>
      <Title className="news-title">{over && <small>{over}<span className="sr-only">:</span> </small>}{main}</Title>
      {!folded && <span className="news-text" data-short={post.description.length < 90 || undefined}>{post.description}</span>}
      {children}
    </>
  );
}

/** the shade on the lower half: seen only while it unfolds (newspaper.css) */
const Shade = () => <span className="news-shade" aria-hidden="true" />;

/** The bent wire that holds the paper: the long loop lies in front, and the short one behind it only shows as a dent. */
const PaperClip = () => (
  <svg className="paper-clip" viewBox="0 0 24 68" fill="none" strokeLinecap="round" aria-hidden="true">
    <path className="clip-dent" d="M17 12V49a5 5 0 0 1-10 0V24" />
    {["shade", "wire", "shine"].map((layer) => <path key={layer} className={`clip-${layer}`} d="M21 23V56a9 9 0 0 1-18 0V10a7 7 0 0 1 14 0" />)}
  </svg>
);

/** An article as the front page of my journal, held by a paper clip. It drops in folded, opens, and gets its clip. Render it inside a list: it is an <li>.
 * `folded`, on the home page: folded in half, so only the headline is seen. */
export function Clipping({ post, folded }: { post: PostSummary; folded?: boolean }) {
  return (
    <li className={folded ? "clipping folded" : "clipping"}>
      <a href={link(`/blog/${post.slug}`)}>
        <FrontPage post={post} Title="span" folded={folded}>
          <span className="news-more">{tr("Read the article")} <ArrowRight size={16} aria-hidden="true" /></span>
        </FrontPage>
      </a>
      {!folded && <Shade />}
      <PaperClip />
    </li>
  );
}

/** What stands on an article in the journal's pile (Pile): there a click on the paper shows the next one, and only its link opens it. */
export function ClippingOnPile({ post }: { post: PostSummary }) {
  return (
    <>
      <div>
        <FrontPage post={post} Title="h3">
          <a className="pile-link" href={link(`/blog/${post.slug}`)} aria-label={`${tr("Read the article")}: ${post.title}`}>{tr("Read the article")} <ArrowRight size={16} aria-hidden="true" /></a>
        </FrontPage>
      </div>
      <Shade />
      <PaperClip />
    </>
  );
}
