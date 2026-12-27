import type { MouseEventHandler } from "react";

import { ArrowRight, Gem, Sparkles } from "lucide-react";

import type { Case } from "../../lib/services";

const ICONS = { gem: Gem, sparkles: Sparkles };

/**
 * A freelance case on a card hung on the wall, like a project card: the picture (or an icon while there is none),
 * the name, what it does for the client, Preview (or where it stands), and a button that says what this kind of
 * work can do for you. On the home page's showcase and in the services page's "See an example".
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
  const Icon = item.icon ? ICONS[item.icon] : null;
  return (
    <Tag className="case-card project-card">
      <span className="peg-hook" aria-hidden="true" />
      <div className="project-preview case-preview">
        {item.image ? (
          <img src={item.image} alt={item.alt ?? ""} loading="lazy" />
        ) : (
          Icon && <Icon size={44} strokeWidth={1.4} aria-hidden="true" />
        )}
      </div>
      <div className="case-body">
        <h3 id={titleId}>{item.name}</h3>
        <p className="text-body">{item.text}</p>
      </div>
      <div className="case-foot">
        {item.preview ? (
          <a className="case-preview-link" href={item.preview} target="_blank" rel="noopener noreferrer">
            Preview <ArrowRight size={14} aria-hidden="true" />
          </a>
        ) : (
          <span className="case-status">{item.status}</span>
        )}
        {item.cta && (
          <a className="btn-accent case-cta" href={ctaHref} onClick={onCta}>
            {item.cta}
          </a>
        )}
      </div>
    </Tag>
  );
}
