import { ArrowRight, Download } from "lucide-react";

import { SITE } from "../../lib/site";

/**
 * The hero's introduction, the same as the portfolio page's top (portfolio/PortfolioTop, the pf- classes): my
 * name, what I do in one sentence, a door each for clients and recruiters, and the lamp over my laptop on a
 * shelf. global.css (.hello) keeps it clear of the bar under the pictures.
 */
export function Hello({ on }: { on: boolean }) {
  return (
    <div className="hero-view hello" data-on={on || undefined} aria-hidden={!on}>
      <div className="hello-in pf-top page-shell">
        <div className="pf-top-copy">
          <p className="tape text-sm">Open to work</p>
          <p className="pf-name">{SITE.owner}</p>
          <p className="pf-lead text-body">
            Full-stack developer in Helsinki. I build websites, business tools and AI features that people find easy to use.
          </p>
          <div className="pf-doors">
            <a className="pf-note" href="/portfolio#services" data-tone="yellow">
              <b>I need something built</b>
              <span>What I can help with, and what it costs</span>
              <ArrowRight size={20} aria-hidden="true" />
            </a>
            <a className="pf-note" href="/portfolio#about" data-tone="green">
              <b>I am hiring</b>
              <span>Experience, skills and studies in one look</span>
              <ArrowRight size={20} aria-hidden="true" />
            </a>
          </div>
          <a className="btn-accent pf-cv" href={SITE.cv} target="_blank" rel="noopener">
            <Download size={18} aria-hidden="true" /> Download CV
          </a>
        </div>
        <div className="pf-scene" aria-hidden="true">
          <img className="pf-lamp" src="/desk/items/lamp.webp" alt="" width={516} height={566} loading="lazy" />
          <img className="pf-laptop" src="/desk/items/laptop.webp" alt="" width={1311} height={743} loading="lazy" />
          <span className="shelf" />
        </div>
      </div>
    </div>
  );
}
