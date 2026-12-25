import { Section, Stack, Text } from "@luarakelly/intrinsic-ui";

import { ArrowUpRight } from "lucide-react";

type Work = { name: string; kind: string; what: string; did: string; tech: string; image: string; alt: string; href: string };

const WORK: Work[] = [
  {
    name: "Valkeakosken Autohuolto",
    kind: "Website, design proposal",
    what: "A one-page website for a car garage: pick the services, book a time, or call.",
    did: "Design and code",
    tech: "HTML, CSS, JavaScript, 3D",
    image: "/projects/autohuolto.webp",
    alt: "The garage's website on a laptop, with the building behind the headline",
    href: "/desk/sites/garage.html",
  },
  {
    name: "Twinora Lab",
    kind: "Industrial software",
    what: "Scan a plant room, name its equipment and explore it in the browser, with AI that runs locally.",
    did: "Architecture, backend, frontend, tests",
    tech: "Python, FastAPI, React, TypeScript",
    image: "/projects/twinora.webp",
    alt: "The scanned boiler room in Twinora",
    href: "/projects?project=twinora-lab",
  },
  {
    name: "Mursu Sushi",
    kind: "Restaurant ordering",
    what: "Customers order online and follow their order live, from the kitchen to the table.",
    did: "Database, API and frontend state",
    tech: "React, TypeScript, Express, MySQL",
    image: "/projects/mursu-sushi.webp",
    alt: "The Mursu Sushi ordering site",
    href: "/projects?project=mursu-sushi",
  },
  {
    name: "intrinsic-ui",
    kind: "Open source",
    what: "React building blocks for pages that fit any screen by themselves. This site uses them.",
    did: "Library, documentation, releases",
    tech: "React, TypeScript, GitHub Actions",
    image: "/projects/intrinsic-ui.webp",
    alt: "The intrinsic-ui documentation site",
    href: "/projects?project=personal-ui-sdk",
  },
];

/** Four projects, each answering the same three questions: what it is, what I did, with what. */
export function SelectedWork() {
  return (
    <Section id="work" className="pf-section" aria-labelledby="pf-work">
      <Stack gap="2" className="connect-head">
        <Text as="h2" id="pf-work" className="section-heading">Selected work</Text>
        <Text as="p" className="tape text-sm">Four projects, four kinds of problem</Text>
      </Stack>
      <ul className="pf-works">
        {WORK.map((w) => (
          <li key={w.name} className="pf-work project-card">
            <span className="peg-hook" aria-hidden="true" />
            <div className="project-preview"><img src={w.image} alt={w.alt} loading="lazy" /></div>
            <div className="pf-work-body">
              <p className="pf-kind">{w.kind}</p>
              <h3><a href={w.href}>{w.name} <ArrowUpRight size={18} aria-hidden="true" /></a></h3>
              <p className="text-body">{w.what}</p>
              <dl>
                <div><dt>I did</dt><dd>{w.did}</dd></div>
                <div><dt>With</dt><dd>{w.tech}</dd></div>
              </dl>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
