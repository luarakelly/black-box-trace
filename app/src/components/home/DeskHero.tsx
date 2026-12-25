import { useEffect, useRef, useState } from "react";

import { Section, Text } from "@luarakelly/intrinsic-ui";

import { Box, ChevronLeft, ChevronRight, Images, Pause, Play } from "lucide-react";

import { SITE } from "../../lib/site";
import { TOUR } from "../../lib/tour";

import { Hello } from "./Hello";

// the introduction first, then the tour's stops. Under them: a dot for each and More (the name is for screen
// readers; the tour's sentences are for the 3D desk's tour bar)
// About me has no picture of its own here: the introduction is about me, so its More goes there
const [HELLO, ...STOPS] = TOUR;
const ABOUT = STOPS.find((s) => s.id === "about")!;
const SLIDES = [
  { ...HELLO, href: ABOUT.href },
  ...STOPS.filter((s) => s !== ABOUT),
];
const seconds = (id: string) => (id === "hello" ? 8 : 6); // the introduction has more to read

/** One view of the desk, by day and in the evening: global.css shows the one of the current theme. Each loads only
 * when it is next: the introduction is what everyone sees first. */
function View({ id, on }: { id: string; on: boolean }) {
  return (
    <div className="hero-view" data-on={on || undefined} aria-hidden="true">
      {(["evening", "day"] as const).map((time) => (
        <picture key={time} className={`hero-${time}`}>
          <source media="(max-aspect-ratio: 1/1)" srcSet={`/desk/views/${time}-${id}-tall.webp`} />
          <img src={`/desk/views/${time}-${id}.webp`} alt="" loading="lazy" decoding="async" />
        </picture>
      ))}
    </div>
  );
}

/**
 * The hero: pictures of my desk that follow the quick tour, so everyone gets the idea in half a minute on any
 * device. Nothing moves until the visitor asks: the arrow to the right pulses until it is first pressed, and from
 * then on the pictures go on by themselves (unless reduced motion is asked for). The arrows on the sides show while
 * the pointer moves; a click on the picture pauses or plays.
 * "Try the 3D version" swaps them for the desk itself (src/pages/desk.astro, in a frame, so its keyboard,
 * Esc key and full-window layers stay apart from the site's). The 3D is heavy, so nothing of it loads before that.
 */
export function DeskHero() {
  const [at, setAt] = useState(0);
  const [seen, setSeen] = useState(0); // the furthest picture asked for: the one after it is loaded ahead
  const [started, setStarted] = useState(false); // the arrow to the right was pressed once
  const [playing, setPlaying] = useState(false);
  const [awake, setAwake] = useState(false); // the pointer moved a moment ago: the arrows show
  const [blink, setBlink] = useState(0); // a click paused or played: the sign pulses in the middle
  const [open, setOpen] = useState(false);
  const [home, setHome] = useState(true); // the 3D desk shows its own back button while something on it is open
  const [rest, setRest] = useState(false); // something in it has focus, or the pointer is on the dock
  const start = useRef<number | null>(null);
  const sleep = useRef<ReturnType<typeof setTimeout>>(undefined);

  const go = (n: number) => {
    const next = (n + SLIDES.length) % SLIDES.length;
    setAt(next);
    setSeen((s) => Math.max(s, next));
  };
  const forward = () => {
    if (!started) {
      setStarted(true);
      setPlaying(!matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
    go(at + 1);
  };
  const wake = () => {
    setAwake(true);
    clearTimeout(sleep.current);
    sleep.current = setTimeout(() => setAwake(false), 2000);
  };

  useEffect(() => {
    // "Try again" on the desk reloads the page and asks to open it again (desk-hud.js, noDesk)
    if (sessionStorage.getItem("desk-open")) {
      sessionStorage.removeItem("desk-open");
      setOpen(true);
    }
    return () => clearTimeout(sleep.current);
  }, []);

  useEffect(() => {
    if (!playing || open || rest) return;
    const t = setTimeout(() => document.hidden || go(at + 1), seconds(SLIDES[at].id) * 1000);
    return () => clearTimeout(t);
    // only these start the wait again: the arrows showing and hiding as the pointer moves must not
  }, [at, playing, open, rest]);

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
      data-awake={awake || undefined}
      onFocus={(e: React.FocusEvent) => e.target.matches(":focus-visible") && setRest(true)} // from the keyboard, not a click
      onBlur={() => setRest(false)}
      onPointerMove={(e: React.PointerEvent) => e.pointerType === "mouse" && wake()}
      onTouchStart={(e: React.TouchEvent) => {
        start.current = e.touches[0].clientX;
        wake();
      }}
      onTouchEnd={(e: React.TouchEvent) => {
        const d = e.changedTouches[0].clientX - (start.current ?? 0);
        if (Math.abs(d) > 45) {
          if (d < 0) forward();
          else if (started) go(at - 1);
        }
      }}
      onClick={(e: React.MouseEvent) => {
        // a click on the picture, not on a link or a button, pauses or plays once the pictures have started
        if (!started || (e.target as Element).closest("a, button")) return;
        setPlaying(!playing);
        setBlink((b) => b + 1);
      }}
    >
      {title}
      {SLIDES.map((s, i) => i <= seen + 1 && (s.id === "hello" ? <Hello key={s.id} on={i === at} /> : <View key={s.id} id={s.id} on={i === at} />))}

      {blink > 0 && (
        <span key={blink} className="hero-blink" aria-hidden="true">
          {playing ? <Play size={34} fill="currentColor" /> : <Pause size={34} fill="currentColor" />}
        </span>
      )}
      <p className="sr-only" aria-live="polite">
        {blink > 0 ? (playing ? "Playing" : "Paused") : ""}
      </p>

      {started && (
        <button type="button" className="hero-side hero-prev" aria-label="Previous picture" onClick={() => go(at - 1)}>
          <ChevronLeft size={40} strokeWidth={2.4} aria-hidden="true" />
        </button>
      )}
      <button type="button" className="hero-side hero-next" data-call={!started || undefined} aria-label="Next picture" onClick={forward}>
        <ChevronRight size={40} strokeWidth={2.4} aria-hidden="true" />
      </button>

      <div className="hero-dock" onPointerEnter={() => setRest(true)} onPointerLeave={() => setRest(false)}>
        <div className="hero-bar" aria-live={playing ? "off" : "polite"}>
          <span className="hero-dots" aria-label={`Picture ${at + 1} of ${SLIDES.length}: ${slide.name}`} role="img">
            {SLIDES.map((s, i) => <i key={s.id} data-on={i === at || undefined} />)}
          </span>
          <a className="hero-more" href={slide.href}>
            More<span className="sr-only"> about: {slide.name}</span>
          </a>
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
