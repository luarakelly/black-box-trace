import { PageIntro } from "../shell/page-intro/PageIntro";

/** Top of the blog: the same title block as the projects page, no terminal card. */
export function BlogHeader() {
  return (
    <PageIntro
      title="Writing & Insights"
      lead="Thoughts on systems engineering, frontend architecture, local AI, and building in public."
    />
  );
}
