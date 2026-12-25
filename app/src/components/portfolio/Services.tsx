import { Section, Stack, Text } from "@luarakelly/intrinsic-ui";

import { AppWindow, Check, Cpu, Factory, Layers } from "lucide-react";

import { CARE_PER, eur, PLANS } from "../../lib/plans";

const HELP = [
  { icon: AppWindow, name: "Websites", text: "Clear, quick, and good on a phone.", tone: "green" },
  { icon: Layers, name: "Full-stack applications", text: "Booking, ordering, internal tools: from database to screen.", tone: "blue" },
  { icon: Factory, name: "Automating company systems", text: "Industrial and office work that is still copied by hand.", tone: "orange" },
  { icon: Cpu, name: "AI integration", text: "AI in the tools you already use. It can run on your own computers.", tone: "purple" },
];

const STEPS = [
  { name: "Discovery and scope", text: "We find the real problem and the smallest version that solves it." },
  { name: "Build and iterate", text: "You see a working demo every week and say what to change." },
  { name: "Handover and docs", text: "You get clean code, a working site and instructions in plain words." },
];

/** For clients: what I can help with, how it goes, and the three packages. */
export function Services() {
  return (
    <Section id="services" className="pf-section" aria-labelledby="pf-help">
      <Text as="h2" id="pf-help" className="section-heading connect-head">What I can help with</Text>
      <ul className="pf-notes">
        {HELP.map(({ icon: Icon, name, text, tone }) => (
          <li key={name} className="pf-note" data-tone={tone}>
            <Icon size={30} strokeWidth={1.6} aria-hidden="true" />
            <b>{name}</b>
            <span>{text}</span>
          </li>
        ))}
      </ul>

      <Text as="h2" className="section-heading connect-head pf-gap">How it goes</Text>
      <ol className="pf-notes pf-steps">
        {STEPS.map((s) => (
          <li key={s.name} className="pf-note" data-tone="yellow"><b>{s.name}</b><span>{s.text}</span></li>
        ))}
      </ol>

      <Stack gap="2" className="connect-head pf-gap" id="prices">
        <Text as="h2" className="section-heading">Prices</Text>
        <Text as="p" className="tape text-sm">You know the price before we start</Text>
      </Stack>
      <ul className="pf-plans">
        {PLANS.map((p) => (
          <li key={p.n} className="pf-plan sheet">
            <h3>{p.n}</h3>
            <p className="text-body">{p.t}</p>
            <p className="pf-price"><small>from</small> {p.price}</p>
            <ul>{p.f.map((f) => <li key={f}><Check size={18} aria-hidden="true" /> {f}</li>)}</ul>
            <p className="pf-care">Care: {eur(p.c)} a {CARE_PER} for updates, backups and small changes</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
