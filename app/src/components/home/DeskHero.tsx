import { useEffect, useRef, useState } from "react";

import { Section, Text } from "@luarakelly/intrinsic-ui";

import { ArrowRight, Box, ChevronLeft, ChevronRight, Images, X } from "lucide-react";

import { SITE } from "../../lib/site";
import { TOUR } from "../../lib/tour";

import { PricePoster } from "./PricePoster";

// the pictures on the laptop's screen: the quick tour's stops, without the introduction (the hero's words are the
// introduction) and Leave a message (the form is at the end of the page). Their names and More links are the tour's.
const ALT: Record<string, string> = {
  notes: "My board over the desk: how I work, in three steps, and what I can help with",
  project: "A website I designed for a car garage, Valkeakosken Autohuolto, open on my laptop",
  prices: "My price poster: a basic website from €799, a full-stack web app from €1,499, and additional services",
  about: "My notebook, open on the desk: Hi, I'm Luara. I like opening closed boxes to find out how the thing inside works",
};
const SLIDES = TOUR.filter((s) => s.id in ALT);

/** One picture on the screen. The board and the notebook have a picture by day and one in the evening: global.css
 * shows the one of the current theme. */
function Slide({ id, on }: { id: string; on: boolean }) {
  return (
    <div className="screen-slide" data-on={on || undefined} aria-hidden={!on}>
      {id === "prices" ? (
        <>
          <PricePoster />
          <p className="sr-only">{ALT.prices}</p>
        </>
      ) : id === "project" ? (
        <img src="/home/screen/garage.webp" alt={ALT.project} width={860} height={543} decoding="async" />
      ) : (
        (["evening", "day"] as const).map((time) => (
          <img key={time} className={`screen-${time}`} src={`/home/screen/${time}-${id}.webp`} alt={time === "evening" ? ALT[id] : ""} width={860} height={543} decoding="async" />
        ))
      )}
    </div>
  );
}

/**
 * The hero: who I am and a door each for clients and recruiters, beside my laptop on its shelf under the lamp. The
 * laptop's screen asks to try the 3D desk (a page of its own, src/pages/desk.astro: nothing of the 3D loads here) or
 * to see pictures. The pictures change only when asked, with the bar under the shelf, which also closes them.
 */
export function DeskHero() {
  const [at, setAt] = useState<number | null>(null); // the picture on the screen; null: the desktop and its two buttons
  const [opened, setOpened] = useState(false); // the pictures were asked for once: they load from then on
  const start = useRef<number | null>(null);
  const seeRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const moved = useRef(false); // focus follows only what the visitor did, not the first render

  const go = (n: number) => setAt((n + SLIDES.length) % SLIDES.length);
  const open = () => {
    setOpened(true);
    setAt(0);
  };

  // the button pressed goes away: focus goes to the bar when the pictures open, back to See pictures when they close
  const showing = at !== null;
  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }
    (showing ? nextRef : seeRef).current?.focus({ preventScroll: true });
  }, [showing]);

  const slide = at === null ? null : SLIDES[at];

  return (
    <Section className="desk-hero" aria-labelledby="hero-title">
      <Text as="h1" id="hero-title" className="sr-only">
        {SITE.name}: by {SITE.owner}
      </Text>
      <div className="hero-in page-shell">
        <div className="hero-copy">
          <p className="pf-name">
            Hi, I am <span>{SITE.owner}</span>
          </p>
          <p className="hero-lead text-body">
            Full-stack developer in Helsinki. Focused on helping companies to build their online presence and automate
            repetitive manual tasks. Let me see how I can help you:
          </p>
          <div className="hero-doors">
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

        <div className="hero-scene">
          <div className="hero-rig">
            <img className="hero-lamp" src="/desk/items/lamp.webp" alt="" width={516} height={566} />
            <div className="hero-laptop">
              <img src="/desk/items/laptop.webp" alt="" width={1311} height={743} fetchPriority="high" />
              <div
                className="hero-screen"
                role="group"
                aria-roledescription="carousel"
                aria-label="Pictures of my work"
                onTouchStart={(e) => (start.current = e.touches[0].clientX)}
                onTouchEnd={(e) => {
                  const d = e.changedTouches[0].clientX - (start.current ?? 0);
                  if (at !== null && Math.abs(d) > 45) go(at + (d < 0 ? 1 : -1));
                }}
              >
                {opened && SLIDES.map((s, i) => <Slide key={s.id} id={s.id} on={i === at} />)}
                {at === null && (
                  <div className="screen-home">
                    <a className="screen-btn" href="/desk">
                      <Box aria-hidden="true" /> Try my 3D desk
                    </a>
                    <button ref={seeRef} type="button" className="screen-btn" data-tone="paper" onClick={open}>
                      <Images aria-hidden="true" /> See pictures
                    </button>
                  </div>
                )}
              </div>
            </div>
            <span className="shelf" />
            {slide && at !== null && (
              <div className="hero-bar">
                <button type="button" className="bar-arrow" aria-label="Previous picture" onClick={() => go(at - 1)}>
                  <ChevronLeft aria-hidden="true" />
                </button>
                <span className="hero-dots" role="img" aria-label={`Picture ${at + 1} of ${SLIDES.length}: ${slide.name}`}>
                  {SLIDES.map((s, i) => <i key={s.id} data-on={i === at || undefined} />)}
                </span>
                <a className="hero-more" href={slide.href}>
                  More<span className="sr-only"> about: {slide.name}</span>
                </a>
                <button ref={nextRef} type="button" className="bar-arrow" aria-label="Next picture" onClick={() => go(at + 1)}>
                  <ChevronRight aria-hidden="true" />
                </button>
                <button type="button" className="bar-close" aria-label="Close the pictures" onClick={() => setAt(null)}>
                  <X aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {slide ? `Picture ${(at ?? 0) + 1} of ${SLIDES.length}: ${slide.name}` : ""}
      </p>
    </Section>
  );
}
