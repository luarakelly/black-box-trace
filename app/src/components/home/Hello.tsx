import { ArrowRight, Download } from "lucide-react";

import { SITE } from "../../lib/site";

/**
 * The hero's introduction, in the look of the portfolio page's top (portfolio/PortfolioTop): my name, what I do in
 * one sentence, a door each for clients and recruiters, and my laptop under the lamp.
 */
export function Hello({ on }: { on: boolean }) {
  return (
    <div className="hero-view hello" data-on={on || undefined} aria-hidden={!on}>
      <span className="hello-table" aria-hidden="true" />
      <div className="hello-in page-shell">
        <div className="hello-copy">
          <p className="tape text-sm">Open to work</p>
          <p className="hello-name">{SITE.owner}</p>
          <p className="hello-note">
            Full-stack developer in Helsinki. I build websites, business tools and AI features that people find easy to use.
          </p>
          <div className="hello-doors">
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
        <div className="hello-scene" aria-hidden="true">
          <img className="hello-lamp" src="/desk/items/lamp.webp" alt="" width={516} height={566} loading="lazy" />
          <img className="hello-laptop" src="/desk/items/laptop.webp" alt="" width={1311} height={743} loading="lazy" />
        </div>
      </div>
    </div>
  );
}
