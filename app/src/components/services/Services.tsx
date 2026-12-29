import { Section, Text } from "@luarakelly/intrinsic-ui";

import { Plus } from "lucide-react";
import { tr } from "../../lib/i18n";

const STEPS = [
  { name: "Discovery and scope", text: "We find the real problem and the smallest version that solves it." },
  { name: "Build and iterate", text: "You see a working demo every week and say what to change." },
  { name: "Handover and docs", text: "You get clean code, a working site and instructions in plain words." },
];

const QUESTIONS = [
  { q: "Is the price I see the final price?", a: "It is the price of what you chose. I confirm it before we start, and it changes only if you ask for more." },
  { q: "What is the monthly fee for?", a: "Updates, backups and small changes, so the site keeps working after it is finished." },
  { q: "Which additional service is included in the full-stack package?", a: "One, and you choose it. If you add more, the most expensive one is the included one." },
  { q: "What is the difference between an external and an internal booking?", a: "An external one is a ready service, such as Google Calendar, placed on your site. An internal one is part of your own system: it looks like your site and you own the data." },
  { q: "What is the difference between front end and back end?", a: "The front end is what people see and press. The back end works behind it: it saves the data and decides who can do what. A finished tool needs both, so choose only one if you already have the other." },
  { q: "Can you add something to the website I already have?", a: "Yes. Choose only from the additional services, and I first check that they fit your site." },
  { q: "Will I see the work before it is finished?", a: "Yes. You see a working demo every week and say what to change." },
  { q: "What do I get at the end?", a: "A working site, clean code and instructions in plain words." },
  { q: "Which languages can we speak?", a: "English, Portuguese, Finnish or Spanish. My English and Portuguese are the strongest." },
];

export function HowIWork() {
  return (
    <Section id="how" className="pf-section" aria-labelledby="sv-how">
      <Text as="h2" id="sv-how" className="section-heading">{tr("How I work")}</Text>
      <ol className="cards-2 cards-3 steps">
        {STEPS.map((s, i) => (
          <li key={s.name} className="sticker" data-tone="yellow">
            <b>0{i + 1}</b>
            <h3>{tr(s.name)}</h3>
            <p>{tr(s.text)}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function Questions() {
  return (
    <Section id="questions" className="pf-section" aria-labelledby="sv-questions">
      <Text as="h2" id="sv-questions" className="section-heading">{tr("Frequent questions")}</Text>
      <div className="sv-questions">
        {QUESTIONS.map(({ q, a }) => (
          <details key={q}>
            <summary>{tr(q)} <i><Plus size={18} aria-hidden="true" /></i></summary>
            <p>{tr(a)}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
