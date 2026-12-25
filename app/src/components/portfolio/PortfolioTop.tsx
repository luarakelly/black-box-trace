import { Section, Stack, Text } from "@luarakelly/intrinsic-ui";

import { ArrowDown, Download } from "lucide-react";

import { SITE } from "../../lib/site";

/** Who I am in one sentence, and a door each for clients and recruiters. */
export function PortfolioTop() {
  return (
    <Section className="pf-top" aria-labelledby="pf-name">
      <div className="pf-top-copy">
        <Text as="p" className="tape text-sm">Open to work</Text>
        <Text as="h1" id="pf-name" className="pf-name">{SITE.owner}</Text>
        <Text as="p" className="pf-lead text-body">
          Full-stack developer in Helsinki. I build websites, business tools and AI features that people find easy to use.
        </Text>
        <Stack direction="row" wrap="wrap" gap="4" className="pf-doors">
          <a className="pf-note" href="#services" data-tone="yellow">
            <b>I need something built</b>
            <span>What I can help with, and what it costs</span>
            <ArrowDown size={20} aria-hidden="true" />
          </a>
          <a className="pf-note" href="#about" data-tone="green">
            <b>I am hiring</b>
            <span>Experience, skills and studies in one look</span>
            <ArrowDown size={20} aria-hidden="true" />
          </a>
        </Stack>
        <a className="btn-accent pf-cv" href={SITE.cv} target="_blank" rel="noopener">
          <Download size={18} aria-hidden="true" /> Download CV
        </a>
      </div>
      {/* the things from the desk, as still pictures */}
      <div className="pf-scene" aria-hidden="true">
        <img className="pf-lamp" src="/desk/items/lamp.webp" alt="" width={516} height={566} />
        <img className="pf-laptop" src="/desk/items/laptop.webp" alt="" width={1311} height={743} />
        <span className="shelf" />
      </div>
    </Section>
  );
}
