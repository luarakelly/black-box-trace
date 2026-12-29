import { ArrowLeft } from "lucide-react";

import { Button, useReturn } from "@luarakelly/intrinsic-ui";
import { link, tr } from "../../lib/i18n";

const BLOG = "/blog/";

/** true when the visitor opened this article from the blog listing of this site */
function cameFromBlog() {
  try {
    const from = new URL(document.referrer);
    return from.origin === window.location.origin && /^(\/fi)?\/blog\/?$/.test(from.pathname) && window.history.length > 1;
  } catch {
    return false;
  }
}

/**
 * "Back to all articles": from the blog listing it goes back in history, so the listing keeps its
 * scroll position; from anywhere else (home, a search engine, a shared link) it opens the blog.
 */
export function BackLink() {
  const back = useReturn({ fallback: link(BLOG), canGoBack: cameFromBlog });
  return (
    <Button as="a" href={back.href} onClick={back.onClick} className="article-back">
      <ArrowLeft size={16} aria-hidden="true" /> {tr("Back to all articles")}
    </Button>
  );
}
