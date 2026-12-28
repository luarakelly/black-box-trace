import { Download } from "lucide-react";

import { PHOTOS } from "../../lib/about";
import { HeroStack } from "../shell/hero-stack/HeroStack";

/**
 * The top of the about page: who I am and what I'm looking for, with my CV, beside a pile of framed photos: my
 * portrait, the lab where I started, and what I do away from the keyboard.
 */
export function AboutTop({ cv }: { cv: string }) {
  return (
    <HeroStack
      variant="photo"
      className="ab-top"
      label="Photos of me and of what I like"
      items={PHOTOS.map((p) => ({ id: p.id, label: p.caption }))}
      intro={
        <>
          <h1 className="ph-title">
            About me<span className="ph-dot">.</span>
          </h1>
          <p className="ph-text">
            I'm a software developer in Helsinki, and I study software engineering at Metropolia. Before that I worked in
            a botany lab and taught biology in São Paulo, so I test before I believe and explain until it is clear.
          </p>
          <p className="ph-text">
            <b>I'm looking for a job as a software developer.</b> I like making systems do the repetitive work: connecting
            machines, data and tools, so nobody has to copy things by hand.
          </p>
          <a className="btn-accent ph-cv" href={cv} target="_blank" rel="noopener">
            <Download size={18} aria-hidden="true" /> Download CV
          </a>
        </>
      }
      renderCard={(i) => {
        const p = PHOTOS[i];
        return (
          <figure className="hs-photo">
            <img src={p.src} alt={p.alt} width={p.width} height={p.height} loading={i === 0 ? "eager" : "lazy"} />
            <figcaption>{p.caption}</figcaption>
          </figure>
        );
      }}
    />
  );
}
