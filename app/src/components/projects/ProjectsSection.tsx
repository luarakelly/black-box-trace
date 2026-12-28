import { useEffect, useMemo, useRef, useState } from "react";

import { Modal } from "@luarakelly/intrinsic-ui";
import { ArrowRight, Code2, SquareArrowOutUpRight } from "lucide-react";

import { HeroStack } from "../shell/hero-stack/HeroStack";
import { ListingBar, ListingEmpty, ListingHead } from "../shell/listing-bar/ListingBar";
import { GithubIcon } from "../shell/icons";
import { ProjectCard, toCardInfo, type ProjectCardData } from "./ProjectsCard";
import { PROJECT_DETAILS_TITLE_ID, ProjectDetails } from "./ProjectDetails";
import { isInProgress } from "../../lib/content-utils";

type Project = ProjectCardData;

/** how many projects the hero's pile holds: the featured ones first */
const HERO_MAX = 6;

const STATUS_OPTIONS = [
  { label: "In progress", value: "in-progress" },
  { label: "Shipped", value: "shipped" },
];
const statusGroup = (p: Project) => (p.status === "completed" ? "shipped" : isInProgress(p.status) ? "in-progress" : "other");

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * The projects page: a pile of project cards on the pegboard, then a bar to search them and filter them by status
 * and technology, and the list. With no search or filter the list shows the projects that aren't on the pile; with
 * one it shows every project that matches, those on the pile too. A project's details open in a modal.
 */
export function ProjectsSection({ projects }: { projects: Project[] }) {
  const hero = useMemo(() => [...projects.filter((p) => p.featured), ...projects.filter((p) => !p.featured)].slice(0, HERO_MAX), [projects]);

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [tech, setTech] = useState("");
  const techOptions = useMemo(
    () => [...new Set(projects.flatMap((p) => p.stack))].sort((a, b) => a.localeCompare(b)).map((t) => ({ value: t, label: t })),
    [projects],
  );
  const filtering = query.trim() !== "" || status !== "" || tech !== "";
  const shown = useMemo(() => {
    if (!filtering) return projects.filter((p) => !hero.includes(p));
    const q = query.trim().toLowerCase();
    return projects.filter(
      (p) =>
        (!status || statusGroup(p) === status) &&
        (!tech || p.stack.includes(tech)) &&
        (!q || [p.title, p.description, ...p.stack].some((s) => s.toLowerCase().includes(q))),
    );
  }, [projects, hero, filtering, query, status, tech]);
  const reset = () => {
    setQuery("");
    setStatus("");
    setTech("");
  };

  // the open project's details, in a modal; kept in the URL (?project=<slug>) so a link can open it
  // (the home page's cards, an article's related project) and Back or a shared link shows the same thing
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  // opened with the play button (or ?play=1): the demo video starts at once
  const [playOnOpen, setPlayOnOpen] = useState(false);
  const openProject = projects.find((p) => p.slug === openSlug);
  const open = (slug: string, play = false) => {
    setPlayOnOpen(play);
    setOpenSlug(slug);
  };
  const close = () => {
    setOpenSlug(null);
    setPlayOnOpen(false);
  };
  const urlRead = useRef(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const slug = params.get("project");
    if (slug && projects.some((p) => p.slug === slug)) {
      setPlayOnOpen(params.get("play") === "1");
      setOpenSlug(slug);
    }
    urlRead.current = true;
  }, [projects]);
  useEffect(() => {
    if (!urlRead.current) return;
    const url = new URL(window.location.href);
    if (openSlug) url.searchParams.set("project", openSlug);
    else url.searchParams.delete("project");
    url.searchParams.delete("play"); // only says how to open; the address keeps just the project
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [openSlug]);

  return (
    <>
      <HeroStack
        variant="project"
        label="My projects"
        legend
        legendTitle="Featured Projects"
        items={hero.map((p) => ({ id: p.slug, label: p.title }))}
        intro={
          <h1 className="ph-title">
            Projects &amp; Experiments<span className="ph-dot">.</span>
          </h1>
        }
        renderCard={(i) => {
          const p = hero[i];
          return (
            <article className="hs-project">
              <span className="hs-pin" aria-hidden="true" />
              {p.cover ? (
                <img src={p.cover} alt="" width={960} height={480} loading={i === 0 ? "eager" : "lazy"} />
              ) : (
                <span className="hs-noimg" aria-hidden="true"><Code2 size={40} strokeWidth={1.25} /></span>
              )}
              <h2>{p.title}</h2>
              <p>{p.description}</p>
              {p.stack.length > 0 && (
                <ul className="hs-chips" aria-label="Technologies">
                  {p.stack.slice(0, 4).map((t) => <li key={t}>{t}</li>)}
                </ul>
              )}
              <div className="hs-foot">
                <button type="button" className="hs-link" onClick={() => open(p.slug)} aria-haspopup="dialog">
                  See the project <ArrowRight size={16} aria-hidden="true" />
                  <span className="sr-only">: {p.title}</span>
                </button>
                <span className="hs-icons">
                  {p.demo && (
                    <a href={p.demo} {...external} aria-label={`${p.title}: live project`} title="Live project">
                      <SquareArrowOutUpRight aria-hidden="true" />
                    </a>
                  )}
                  {p.github && (
                    <a href={p.github} {...external} aria-label={`${p.title}: GitHub repository`} title="GitHub repository">
                      <GithubIcon size={18} />
                    </a>
                  )}
                </span>
              </div>
            </article>
          );
        }}
      />

      <div className="home-body">
        <section className="page-shell listing" aria-labelledby="projects-list">
          <ListingBar
            search={{ value: query, onChange: setQuery, label: "Search projects" }}
            selects={[
              { label: "Status", allLabel: "Any status", value: status, options: STATUS_OPTIONS, onChange: setStatus },
              { label: "Technology", allLabel: "All tech", value: tech, options: techOptions, onChange: setTech },
            ]}
          />
          {filtering || shown.length > 0 ? (
            <ListingHead id="projects-list" title={filtering ? "Found" : "More projects"} count={shown.length} noun="project" />
          ) : (
            <h2 id="projects-list" className="sr-only">More projects</h2>
          )}
          {shown.length > 0 ? (
            <ul className="home-projects listing-grid">
              {shown.map((p) => (
                <li key={p.slug}>
                  <ProjectCard project={p} onOpen={() => open(p.slug)} onPlay={() => open(p.slug, true)} />
                </li>
              ))}
            </ul>
          ) : filtering ? (
            <ListingEmpty onReset={reset} resetLabel="Show all projects" />
          ) : (
            <p className="lnote">Every project is on the pile above. Search or filter to list them here.</p>
          )}
        </section>
      </div>

      <Modal open={!!openProject} onClose={close} aria-labelledby={PROJECT_DETAILS_TITLE_ID} className="project-modal">
        {openProject && (
          <ProjectDetails
            key={openProject.slug}
            project={toCardInfo(openProject)}
            relatedCount={openProject.relatedCount}
            autoPlay={playOnOpen}
            onClose={close}
          />
        )}
      </Modal>
    </>
  );
}
