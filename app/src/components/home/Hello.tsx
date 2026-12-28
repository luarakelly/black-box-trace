import { ArrowRight } from "lucide-react";

import { SITE } from "../../lib/site";

/**
 * The hero's introduction: my name, what I do, a door each for clients (the services) and recruiters (about me),
 * and the lamp over my laptop on a shelf. global.css (.hello) keeps it clear of the bar under the pictures.
 */
export function Hello({ on }: { on: boolean }) {
  return (
    <div className="hero-view hello" data-on={on || undefined} aria-hidden={!on}>
      <div className="hello-in pf-top page-shell">
        <div className="pf-top-copy">
          <p className="pf-name">Hi, I am {SITE.owner}</p>
          <p className="pf-lead text-body">
            Full-stack developer in Helsinki. Focused on helping companies to build their online presence and automate
            repetitive manual tasks. Let me see how I can help you:
          </p>
          <div className="pf-doors">
            <a className="pf-note" href="/services" data-tone="paper">
              <b>Do you need something built?</b>
              <span>Explore what I can help with, and what it costs</span>
              <ArrowRight size={20} aria-hidden="true" />
            </a>
            <a className="pf-note" href="/about" data-tone="green">
              <b>Are you hiring?</b>
              <span>Check my experience, skills and studies in one page</span>
              <ArrowRight size={20} aria-hidden="true" />
            </a>
          </div>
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
