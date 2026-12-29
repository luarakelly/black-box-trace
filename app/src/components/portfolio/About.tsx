import type { CSSProperties } from "react";

import { Section, Text } from "@luarakelly/intrinsic-ui";

import { ArrowRight, ChevronLeft, ChevronRight, Download } from "lucide-react";

import { SITE } from "../../lib/site";
import { ListHero } from "../shell/ListHero";
import { Pile } from "../shell/Pile";
import { PATH, type Step as PathStep } from "../../lib/path";
import { SectionTitle } from "../home/WorkAndWriting";
import { ProjectCard, type ProjectCardInfo } from "../shell/project-card/ProjectCard";

const SPOKEN = [
  { name: "Portuguese", level: "Native" },
  { name: "English", level: "Fluent" },
  { name: "Finnish", level: "Intermediate (B2)" },
  { name: "Spanish", level: "Conversational" },
];

const TOOLS = [
  { name: "Programming", items: "TypeScript, JavaScript, Python, Java, SQL" },
  { name: "Frontend", items: "React" },
  { name: "Backend and data", items: "Node.js, Express, FastAPI, PostgreSQL, MySQL, SQLite" },
  { name: "AI", items: "RAG, semantic search, LLM APIs" },
  { name: "Testing", items: "Vitest, pytest, Mocha, Playwright" },
  { name: "Delivery", items: "Git, Docker, GitHub Actions, pnpm, npm" },
];

/** the paintings in the pile: me, and four things about me, each with a paper label */
const PAINTINGS = [
  { key: "me", src: "/about/luara-framed.webp", alt: `Painted portrait of ${SITE.owner}, smiling`, label: `Hi, ${SITE.owner} here` },
  { key: "lab", src: "/about/lab-framed.webp", alt: "Painting of four test tubes in a rack", label: "I know more about honey than most bees" },
  { key: "climbing", src: "/about/climbing-framed.webp", alt: "Painting of a pair of climbing shoes hanging on the wall", label: "I climb, fall and try again" },
  { key: "sewing", src: "/about/sewing-framed.webp", alt: "Painting of an old sewing machine", label: "I only sew to bossa nova" },
  { key: "hammock", src: "/about/hammock-framed.webp", alt: "Painting of a laptop resting in a striped hammock, with a check mark on its screen: the work is done", label: "What some call laziness, I call optimization" },
];

/** Top of the About page: what I do, what I am looking for and the CV, and the pile of paintings. */
export function AboutTop() {
  return (
    <ListHero title="About me">
      <Pile
        items={PAINTINGS.map(({ key, src, alt, label }) => ({
          key,
          name: label,
          className: "painting",
          content: (
            <figure>
              <img src={src} alt={alt} width={1028} height={1182} draggable={false} />
              <figcaption>{label}</figcaption>
            </figure>
          ),
        }))}
        beside={
          <>
            <div className="ab-text">
              <p>
                I'm a full-stack developer in Helsinki, and I study software engineering at Metropolia. Before that I worked
                in a microbiology lab and taught biology in São Paulo, so I test before I believe and explain until it is clear.
              </p>
              <p>
                <b>I'm looking for a job as a software developer.</b> I like making systems do the repetitive work:
                connecting machines, data and tools, so nobody has to copy things by hand.
              </p>
            </div>
            <a className="btn-accent pf-cv" href={SITE.cv} target="_blank" rel="noopener">
              <Download size={18} aria-hidden="true" /> Download CV
            </a>
          </>
        }
      />
    </ListHero>
  );
}

/** What I built at hackathons, and the tool that came after them; the button opens every project. */
export function Built({ projects }: { projects: ProjectCardInfo[] }) {
  return (
    <Section className="pf-section" aria-labelledby="ab-built">
      <SectionTitle id="ab-built" title="What I've built from hackathons" href="/projects" label="View all projects" />
      <div className="cards-2 cards-3 ab-built">
        {projects.map((p) => <ProjectCard key={p.title} project={p} />)}
      </div>
    </Section>
  );
}

function Step({ step, kind }: { step: PathStep; kind: string }) {
  return (
    <div className="nb-step">
      <small>{kind}</small>
      <h3>{step.what}</h3>
      <p>{step.where}</p>
      {step.text && <p className="nb-did">{step.text}</p>}
      {step.links && (
        <p className="nb-links">{step.links.map(({ href, label }) => <a key={href} href={href}>{label} <ArrowRight size={17} aria-hidden="true" /></a>)}</p>
      )}
    </div>
  );
}

const nth = (n: number) => ({ "--n": n }) as CSSProperties;

/** An open spiral notebook, a page for each time from the lab to the code. It is scrolled sideways, and that turns the pages (motion/notebook.ts, styles/notebook.css). */
export function MyPath() {
  return (
    <Section className="pf-section" aria-labelledby="ab-path">
      <div className="notebook">
        <div className="nb-scroll" role="region" tabIndex={0} aria-label="My path: a notebook. The arrow keys turn its pages">
          <div className="nb-track">
            {PATH.map(({ when }, n) => <i key={when} style={nth(n)} aria-hidden="true" />)}
            <div className="nb-book">
              <div className="nb-cover">
                <ol className="nb-pages">
                  {PATH.map(({ when, work, study, gave }, n) => (
                    <li key={when} className="nb-page" style={nth(n)}>
                      {n === 0 && <Text as="h2" id="ab-path" className="notebook-title">My path</Text>}
                      <p className="nb-when"><time>{when}</time></p>
                      <p className="nb-gave">{gave}</p>
                      <Step kind="Work" step={work} />
                      <Step kind="Studies" step={study} />
                    </li>
                  ))}
                </ol>
                <span className="nb-rings" aria-hidden="true" />
                <button type="button" className="nb-arrow" aria-label="Newer page"><ChevronLeft aria-hidden="true" /></button>
                <button type="button" className="nb-arrow" aria-label="Earlier page"><ChevronRight aria-hidden="true" /></button>
              </div>
            </div>
          </div>
        </div>
        <p className="nb-count sr-only" role="status" />
      </div>
    </Section>
  );
}

/** The tech and tools by category, and the languages I speak beside them. */
export function Skills() {
  return (
    <div className="ab-sheets pf-section">
      <Section className="ab-wide" aria-labelledby="ab-tools">
        <Text as="h2" id="ab-tools" className="section-heading">Tech and tools</Text>
        <div className="pf-facts sheet">
          <span className="pin" aria-hidden="true" />
          <dl className="ab-also">{TOOLS.map((t) => <div key={t.name}><dt>{t.name}</dt><dd>{t.items}</dd></div>)}</dl>
        </div>
      </Section>
      <Section className="ab-narrow" aria-labelledby="ab-spoken">
        <Text as="h2" id="ab-spoken" className="section-heading">Languages I speak</Text>
        <div className="pf-facts sheet">
          <span className="pin" aria-hidden="true" />
          <dl className="ab-spoken">{SPOKEN.map((l) => <div key={l.name}><dt>{l.name}</dt><dd>{l.level}</dd></div>)}</dl>
        </div>
      </Section>
    </div>
  );
}
