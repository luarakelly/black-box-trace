import { Section, Text } from "@luarakelly/intrinsic-ui";

import { ArrowRight, BriefcaseBusiness, Hammer } from "lucide-react";

import { SITE } from "../../lib/site";

/**
 * The hero, on the pegboard: who I am and a door each for clients (the services) and recruiters (about me), beside
 * my laptop on the desk under a hanging lamp. The laptop's screen shows the 3D workstation and opens it: a page of
 * its own (src/pages/desk.astro), so nothing of the 3D loads here.
 */
export function DeskHero() {
  return (
    <Section className="desk-hero" aria-labelledby="hero-title">
      <Text as="h1" id="hero-title" className="sr-only">
        {SITE.name}: by {SITE.owner}
      </Text>
      <div className="hero-in page-shell">
        <div className="hero-intro">
          <p className="hero-name">
            Hi, I am <span>{SITE.owner}</span>
          </p>
          <p className="hero-lead text-body">
            Full-stack developer in Helsinki. Focused on helping companies to build their online presence and automate
            repetitive manual tasks. Choose where to start:
          </p>
        </div>
        <div className="hero-doors">
          <a className="hero-door" href="/services" data-tone="paper">
            <Hammer className="hero-door-icon" aria-hidden="true" />
            <ArrowRight className="hero-door-arrow" aria-hidden="true" />
            <b>Need something built?</b>
            <span>Explore what I can help with, and what it costs</span>
          </a>
          <a className="hero-door" href="/about" data-tone="green">
            <BriefcaseBusiness className="hero-door-icon" aria-hidden="true" />
            <ArrowRight className="hero-door-arrow" aria-hidden="true" />
            <b>Hiring?</b>
            <span>Check my experience, skills and studies in one page</span>
          </a>
        </div>

        {/* the desk's top is level with the doors (global.css .hero-rig): the laptop sits on it, the lamp hangs over it */}
        <div className="hero-rig">
          <img className="hero-lamp" src="/desk/items/lamp.webp" alt="" width={516} height={566} />
          <span className="hero-desk" aria-hidden="true" />
          <div className="hero-laptop">
            <img src="/desk/items/laptop.webp" alt="" width={1311} height={743} fetchPriority="high" />
            <a className="hero-screen" href="/desk">
              <img src="/home/screen/desk.webp" alt="" width={900} height={568} />
              <span className="hero-explore">Explore 3D Workstation</span>
            </a>
          </div>
        </div>
      </div>
    </Section>
  );
}
