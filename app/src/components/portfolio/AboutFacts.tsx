import { Section, Text } from "@luarakelly/intrinsic-ui";

import { Download } from "lucide-react";

import { SITE } from "../../lib/site";

// from the CV (public/cv/Luara_Silva_CV.pdf): keep them in step
const PATH = [
  { when: "2025 – now", what: "Freelance web developer", where: "Websites and business tools, Helsinki" },
  { when: "2025 – now", what: "B.Eng. in ICT, Software Engineering", where: "Metropolia UAS" },
  { when: "2024", what: "Software Developer Intern", where: "Codemenders Oy, Espoo" },
  { when: "2018 – 2021", what: "Biology Teacher", where: "Rede Educacional Decisão, São Paulo" },
  { when: "2016 – 2018", what: "Laboratory Technician", where: "Institute of Botany of São Paulo" },
];

const FACTS = [
  { name: "I work with", text: "TypeScript, React, Python, FastAPI, Java, SQL, Docker, local AI models" },
  { name: "Languages", text: "Portuguese (native), English (fluent), Finnish (B2), Spanish (conversational)" },
];

/** For recruiters on the left: the path so far, the tools, the languages and the CV. On the right, the person:
 * a few lines about me over the things from my desk. */
export function AboutFacts() {
  return (
    <Section id="about" className="pf-section" aria-labelledby="pf-about">
      <Text as="h2" id="pf-about" className="section-heading connect-head">About me</Text>
      <div className="pf-about">
        <div className="sheet pf-facts" data-reveal>
          <ol className="pf-timeline">
            {PATH.map((p) => (
              <li key={p.what}><time>{p.when}</time><b>{p.what}</b><span>{p.where}</span></li>
            ))}
          </ol>
          <dl>{FACTS.map((f) => <div key={f.name}><dt>{f.name}</dt><dd>{f.text}</dd></div>)}</dl>
          <a className="btn-accent pf-cv" href={SITE.cv} target="_blank" rel="noopener">
            <Download size={18} aria-hidden="true" /> Download CV
          </a>
        </div>
        <div className="pf-me">
          <div className="pf-me-text">
            <p className="pf-me-hi">Meet <span>✦</span>me<span>✦</span></p>
            <p>
              I didn't start out in software. My first job was in a botany lab in São Paulo, and after that I taught
              biology for three years. The lab taught me to test before I believe, and the classroom to explain until
              it is clear. Both turned out to be good training for writing code.
            </p>
            <p>
              These days I live in Helsinki, study software engineering at Metropolia and practise my Finnish wherever
              I can. Away from the keyboard you'll find me climbing or at the sewing machine, usually with some bossa
              nova playing.
            </p>
          </div>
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
