import { useEffect, useRef } from "react";

import { TableOfContents, type TocItem } from "@luarakelly/intrinsic-ui";
import { tr } from "../../lib/i18n";

/**
 * The article's sections. Sticky beside the article on wide screens, a collapsible list above it on
 * narrow ones (it starts closed there); TableOfContents highlights the section being read.
 */
export function ArticleToc({ items }: { items: TocItem[] }) {
  const box = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    if (box.current && window.matchMedia("(max-width: 64rem)").matches) box.current.open = false;
  }, []);

  return (
    <div className="article-toc">
      <details open ref={box} className="article-toc-box">
        <summary className="article-toc-title">{tr("Table of contents")}</summary>
        <TableOfContents items={items} label={tr("Table of contents")} />
      </details>
    </div>
  );
}
