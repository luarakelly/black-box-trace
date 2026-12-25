import { Section, Text } from "@luarakelly/intrinsic-ui";

import { Download } from "lucide-react";

import { SITE } from "../../lib/site";

// from the CV (public/cv/Luara_Silva_CV.pdf): keep them in step
const FACTS = [
  { name: "Now", text: "ICT student at Metropolia UAS, Software Engineering. 137 of 240 credits, average 4.46 / 5" },
  { name: "I work with", text: "TypeScript, React, Python, FastAPI, Java, SQL, Docker, local AI models" },
  { name: "Languages", text: "Portuguese (native), English (fluent), Finnish (B2), Spanish (conversational)" },
  { name: "Where", text: "Helsinki, Finland" },
];

const PATH = [
  { when: "2025 – now", what: "B.Eng. in ICT, Software Engineering", where: "Metropolia UAS" },
  { when: "2024", what: "Software Developer Intern", where: "Codemenders Oy, Espoo" },
  { when: "2018 – 2021", what: "Biology Teacher", where: "Rede Educacional Decisão, São Paulo" },
  { when: "2016 – 2018", what: "Laboratory Technician", where: "Institute of Botany of São Paulo" },
];

/** For recruiters: the facts, the path so far and the CV. */
export function AboutFacts() {
  return (
    <Section id="about" className="pf-section" aria-labelledby="pf-about">
      <Text as="h2" id="pf-about" className="section-heading connect-head">About me</Text>
      <div className="pf-about">
        <div className="sheet pf-facts" data-reveal>
          <Text as="p" className="pf-lead text-body">
            I came to software from the laboratory and the classroom. From the first I keep the habit of testing before
            believing, and from the second, of explaining until it is clear.
          </Text>
          <dl>{FACTS.map((f) => <div key={f.name}><dt>{f.name}</dt><dd>{f.text}</dd></div>)}</dl>
          <a className="btn-accent pf-cv" href={SITE.cv} target="_blank" rel="noopener">
            <Download size={18} aria-hidden="true" /> Download CV
          </a>
        </div>
        <div className="pf-path">
          <ol className="sheet">
            {PATH.map((p) => (
              <li key={p.what}><time>{p.when}</time><b>{p.what}</b><span>{p.where}</span></li>
            ))}
          </ol>
          <div className="pf-items" aria-hidden="true">
            <img className="pf-item" src="/desk/items/tubes.webp" alt="" width={419} height={341} loading="lazy" />
            <img className="pf-item" src="/desk/items/sewing.webp" alt="" width={763} height={507} loading="lazy" />
            <img className="pf-item pf-shoes" src="/desk/items/shoes.webp" alt="" width={233} height={474} loading="lazy" />
            <span className="shelf" />
          </div>
        </div>
      </div>
    </Section>
  );
}
