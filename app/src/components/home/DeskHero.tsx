import { useEffect, useState } from "react";

import { Section, Text } from "@luarakelly/intrinsic-ui";

import { ArrowRight, BriefcaseBusiness, Hammer } from "lucide-react";

import { SITE } from "../../lib/site";
import { Rising } from "../shell/Rising";
import { link, tr } from "../../lib/i18n";

const DOORS = [
  { href: "/services", tone: "yellow", Icon: Hammer, title: "Do you need something built?", text: "Explore what I can help with, and what it costs" },
  { href: "/about", tone: "green", Icon: BriefcaseBusiness, title: "Are you hiring?", text: "Check my experience, skills and studies in one page" },
];

/**
 * The hero: my name, what I do in one sentence, and the two main actions, one for clients and one for recruiters.
 * Beside them, quietly, my laptop on a wooden board, with a view of the 3D desk (a page of its own, src/pages/desk.astro). All of it is
 * the link there. Scrolling flies the camera into the laptop until the desk fills the window (motion/cinema.ts); the button on the desk's wooden front lights up once the visitor scrolls, or points at the laptop.
 */
export function DeskHero() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const look = () => scrollY > 40 && setScrolled(true); // and it stays, also back at the top
    look();
    addEventListener("scroll", look, { passive: true });
    return () => removeEventListener("scroll", look);
  }, []);

  return (
    <Section className="desk-hero" aria-label={tr("Introduction")}>
      {/* the light: of CSS, and then of Three.js where the computer can do it (motion/light.ts) */}
      <canvas className="craft" aria-hidden="true" />
      <span className="light-pool" aria-hidden="true" />
      <Text as="h1" className="sr-only">
        {tr("My Workstation: by Luara Silva")}
      </Text>
      <div className="hello pf-top page-shell">
        <div className="pf-top-copy">
          <p className="pf-name"><Rising>{tr("Hi, I am")}</Rising> <br /><Rising>{SITE.owner}</Rising></p>
          <p className="pf-lead text-body">
            <b className="pf-role">{tr("Full-stack developer in Helsinki")}</b>{" "}
            {tr("I help companies build their online presence and automate repetitive manual tasks.")} <span className="nowrap">{tr("Choose where to start:")}</span>
          </p>
          <div className="hero-doors">
            {DOORS.map(({ href, tone, Icon, title, text }) => (
              <a key={href} className="hero-door" href={link(href)} data-tone={tone}>
                <Icon size={26} aria-hidden="true" />
                <span><b>{tr(title)}</b> <small>{tr(text)}</small></span>
                <ArrowRight size={22} aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
        <a className="pf-scene" href={link("/desk")} data-ready={scrolled || undefined}>
          <span className="pf-laptop">
            <span className="pf-board" />
            <img src="/desk/items/laptop.webp" alt="" width={1311} height={743} loading="lazy" />
            <span className="pf-screen">
              {/* the desk as it looks behind the link: its wall is sage in the light theme, forest green in the dark one */}
              <img className="screen-day" src="/desk/views/day-desk-screen.webp" alt="" width={1200} height={762} />
              <img className="screen-evening" src="/desk/views/evening-desk-screen.webp" alt="" width={1200} height={762} loading="lazy" />
              <span className="hero-3d">{tr("Explore 3D Workstation")}</span>
            </span>
          </span>
        </a>
      </div>
    </Section>
  );
}
