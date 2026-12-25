import { useEffect, useRef, useState } from "react";

import { Section, Text } from "@luarakelly/intrinsic-ui";

import { ArrowLeft, ArrowRight, Box, Images, Pause, Play } from "lucide-react";

import { SITE } from "../../lib/site";
import { TOUR } from "../../lib/tour";

import { Hello } from "./Hello";

// the introduction first, then the whole desk, then the tour's stops. Each caption is one line: the name and More
// (the tour's sentences are for the 3D desk's tour bar)
// About me has no picture of its own here: the introduction is about me, so its More goes there
const [HELLO, ...STOPS] = TOUR;
const ABOUT = STOPS.find((s) => s.id === "about")!;
const SLIDES = [
  { ...HELLO, href: ABOUT.href },
  { id: "desk", name: "My desk", href: "/portfolio" },
  ...STOPS.filter((s) => s !== ABOUT),
];
const seconds = (id: string) => (id === "hello" ? 8 : 6); // the introduction has more to read

/** One view of the desk, by day and in the evening: global.css shows the one of the current theme. The first one
 * is what everyone sees first, so it loads straight away; the others only when they are next. */
function View({ id, on, first }: { id: string; on: boolean; first: boolean }) {
  return (
    <div className="hero-view" data-on={on || undefined} aria-hidden="true">
      {(["evening", "day"] as const).map((time) => (
        <picture key={time} className={`hero-${time}`}>
          <source media="(max-aspect-ratio: 1/1)" srcSet={`/desk/views/${time}-${id}-tall.webp`} />
          <img src={`/desk/views/${time}-${id}.webp`} alt="" loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : "auto"} decoding="async" />
        </picture>
      ))}
    </div>
  );
}

/**
 * The hero: pictures of my desk that follow the quick tour, so everyone gets the idea in half a minute on any
 * device. "Try the 3D version" swaps them for the desk itself (src/pages/desk.astro, in a frame, so its keyboard,
 * Esc key and full-window layers stay apart from the site's). The 3D is heavy, so nothing of it loads before that.
 */
export function DeskHero() {
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(0); // the furthest picture asked for: the one after it is loaded ahead
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState(false);
  const [home, setHome] = useState(true); // the 3D desk shows its own back button while something on it is open
  const [rest, setRest] = useState(false); // under the pointer, or something in it has focus
  const start = useRef<number | null>(null);

  const go = (n: number) => {
    const next = (n + SLIDES.length) % SLIDES.length;
    setAt(next);
    setSeen((s) => Math.max(s, next));
  };

  useEffect(() => {
    setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    // "Try again" on the desk reloads the page and asks to open it again (desk-hud.js, noDesk)
    if (sessionStorage.getItem("desk-open")) {
      sessionStorage.removeItem("desk-open");
      setOpen(true);
    }
  }, []);

  useEffect(() => {
    if (!playing || open || rest) return;
    const t = setTimeout(() => document.hidden || go(at + 1), seconds(SLIDES[at].id) * 1000);
    return () => clearTimeout(t);
  });

  useEffect(() => {
    const hear = (e: MessageEvent) => {
      if (e.origin === location.origin && typeof e.data?.deskHome === "boolean") setHome(e.data.deskHome);
    };
    addEventListener("message", hear);
    return () => removeEventListener("message", hear);
  }, []);

  const slide = SLIDES[at];
  const title = (
    <Text as="h1" className="sr-only">
      {SITE.name}: by {SITE.owner}
    </Text>
  );

  if (open)
    return (
      <Section className="desk-hero" aria-label="My desk">
        {title}
        <iframe
          src="/desk"
          title={`${SITE.owner}'s desk in 3D: explore it freely or take the quick tour`}
          allow="microphone; autoplay; fullscreen; encrypted-media; picture-in-picture"
        />
        <button type="button" className="hero-back" hidden={!home} onClick={() => setOpen(false)}>
          <Images size={18} aria-hidden="true" /> Pictures
        </button>
      </Section>
    );

  return (
    <Section
      className="desk-hero"
      aria-label="My desk"
      aria-roledescription="carousel"
      onFocus={() => setRest(true)}
      onBlur={() => setRest(false)}
      onTouchStart={(e: React.TouchEvent) => (start.current = e.touches[0].clientX)}
      onTouchEnd={(e: React.TouchEvent) => {
        const d = e.changedTouches[0].clientX - (start.current ?? 0);
        if (Math.abs(d) > 45) go(at + (d < 0 ? 1 : -1));
      }}
    >
      {title}
      {SLIDES.map((s, i) => i <= seen + 1 && (s.id === "hello" ? <Hello key={s.id} on={i === at} /> : <View key={s.id} id={s.id} on={i === at} first={s.id === "desk"} />))}

      <div className="hero-dock">
        <div className="hero-bar" onPointerEnter={() => setRest(true)} onPointerLeave={() => setRest(false)}>
          <button type="button" className="hero-step" aria-label="Previous picture" onClick={() => go(at - 1)}>
            <ArrowLeft size={24} strokeWidth={2.6} aria-hidden="true" />
          </button>
          <div className="hero-words" aria-live={playing ? "off" : "polite"}>
            <p className="hero-name">
              {slide.name}
              <span className="hero-dots" aria-label={`Picture ${at + 1} of ${SLIDES.length}`} role="img">
                {SLIDES.map((s, i) => <i key={s.id} data-on={i === at || undefined} />)}
              </span>
              <a className="hero-more" href={slide.href}>
                More<span className="sr-only"> about: {slide.name}</span>
              </a>
            </p>
          </div>
          <button type="button" className="hero-step hero-pause" aria-label={playing ? "Pause the pictures" : "Play the pictures"} onClick={() => setPlaying(!playing)}>
            {playing ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
          </button>
          <button type="button" className="hero-step hero-next" aria-label="Next picture" onClick={() => go(at + 1)}>
            <ArrowRight size={24} strokeWidth={2.6} aria-hidden="true" />
          </button>
        </div>
        <button type="button" className="hero-3d" onClick={() => {
            setHome(true);
            setOpen(true);
          }}>
          <Box size={22} aria-hidden="true" /> Try the 3D version
        </button>
      </div>
    </Section>
  );
}
