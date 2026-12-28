import type { MouseEventHandler } from "react";

import { Eye, Hourglass } from "lucide-react";

import type { Case } from "../../lib/services";

/**
 * A freelance case on a card hung on the wall, like a project card: the picture (an empty frame when there is none
 * yet) with Preview (or where the work stands) on its corner, the name, what it does for the client, and a button that says what this kind of work can
 * do for you. On the home page's showcase and in the services page's "See an example".
 */
export function CaseCard({
  item,
  as: Tag = "li",
  ctaHref = "/services",
  onCta,
  titleId,
}: {
  item: Case;
  as?: "li" | "article";
  /** where the button goes */
  ctaHref?: string;
  onCta?: MouseEventHandler<HTMLAnchorElement>;
  titleId?: string;
}) {
  return (
    <Tag className="case-card project-card">
      <span className="peg-hook" aria-hidden="true" />
      <div className="case-preview" style={item.bg ? { background: item.bg } : undefined}>
        {item.image ? (
          <img src={item.image} alt={item.alt ?? ""} width={1200} height={600} loading="lazy" />
        ) : (
          <Hourglass className="case-empty" aria-hidden="true" />
        )}
        {item.preview ? (
          <a className="case-pill" href={item.preview} target="_blank" rel="noopener noreferrer">
            <Eye size={15} aria-hidden="true" /> Preview<span className="sr-only">: {item.name} (opens in a new tab)</span>
          </a>
        ) : (
          item.status && <span className="case-pill">{item.status}</span>
        )}
      </div>
      <div className="case-body">
        <h3 id={titleId}>{item.name}</h3>
        <p className="text-body">{item.text}</p>
      </div>
      {item.cta && (
        <a className="btn-accent case-cta" href={ctaHref} onClick={onCta}>
          {item.cta}
        </a>
      )}
    </Tag>
  );
}
