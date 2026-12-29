import { useEffect, useMemo, useRef, useState } from "react";

import { Modal, Section, step, useHookCollection } from "@luarakelly/intrinsic-ui";

import { isInProgress } from "../../lib/content-utils";
import { SectionTitle } from "../home/WorkAndWriting";
import { ListHero } from "../shell/ListHero";
import { Pile } from "../shell/Pile";
import { FilterBar, FilterMenu } from "../shell/filter-bar/FilterBar";
import { ProjectCard } from "../shell/project-card/ProjectCard";
import { toCardInfo, type ProjectCardData } from "./ProjectsCard";
import { PROJECT_DETAILS_TITLE_ID, ProjectDetails } from "./ProjectDetails";
import { tr } from "../../lib/i18n";

type Props = { projects: ProjectCardData[] };

const FEATURED = 3; // the most that are featured at a time: `featured: true` in the project's file

const STATUSES = [
  { label: "All", value: null },
  { label: "In progress", value: "in-progress" },
  { label: "Shipped", value: "shipped" },
] as const;

/**
 * The projects page, made to grow. On top the featured projects in a pile, under them all the others, all as the home page's
 * cards with their description. The search and the filters are always there, and
 * stay in view while the cards scroll under them.
 * While something is searched or filtered, every match is shown together, the featured ones too.
 */
export function ProjectsSection({ projects }: Props) {
  const all = useMemo(
    () => projects.map((p) => ({ ...p, statusGroup: p.status === "completed" ? "shipped" : isInProgress(p.status) ? "in-progress" : "other" })),
    [projects],
  );
  const list = useHookCollection(all, {
    status: step.filter({ key: "statusGroup", multiple: false }),
    search: step.search({ keys: ["title", "value", "context", "description", "stack"] }),
    tech: step.filter({ key: "stack", mode: "or" }),
  });
  const { status, search, tech } = list;
  const searching = search.query.trim() !== "" || status.hasActive || tech.hasActive;
  const featured = projects.filter((p) => p.featured).slice(0, FEATURED);
  const found = searching ? list.results : list.results.filter((p) => !featured.some((f) => f.slug === p.slug));
  const clear = () => {
    search.setQuery("");
    status.clear();
    tech.clear();
  };

  const asked = [search.query, status.active, tech.active].join("|");

  // the open project's details, in a modal; kept in the URL (?project=<slug>) so a link can open it
  // (the home page's cards, an article's related project) and Back or a shared link shows the same thing
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const [playOnOpen, setPlayOnOpen] = useState(false); // opened with ?play=1: the demo video starts at once
  const openProject = projects.find((p) => p.slug === openSlug);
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

  const card = (p: ProjectCardData, openLabel?: string) => (
    <ProjectCard key={p.slug} openLabel={openLabel} project={{ ...toCardInfo(p, () => setOpenSlug(p.slug)), badges: isInProgress(p.status) ? [{ label: tr("In progress"), tone: "progress" }] : undefined }} />
  );

  return (
    <>
      <ListHero title={tr("Projects & Experiments")}>
        <Pile heading={tr("Featured Projects")} items={featured.map((p) => ({ key: p.slug, name: p.title, className: "on-pile", content: card(p, tr("See the project")) }))} />
      </ListHero>

      <div className="page-shell list-rest" data-searching={searching || undefined}>
        <FilterBar what="projects" query={search.query} onQuery={search.setQuery} asked={asked}>
          <div className="filter-choice" role="group" aria-label={tr("Status")}>
            {STATUSES.map(({ label, value }) => {
              const on = value === null ? !status.hasActive : status.isActive(value);
              return (
                <button key={label} type="button" aria-pressed={on} onClick={() => (value === null ? status.clear() : status.set([value]))}>
                  {tr(label)} <small>{value === null ? all.length : all.filter((p) => p.statusGroup === value).length}</small>
                </button>
              );
            })}
          </div>
          <FilterMenu
            label={tr("Technology")}
            all={tr("All technologies")}
            many={tr("technologies")}
            active={tech.active}
            onChange={tech.set}
            options={[...tech.options].sort().map((t) => ({ value: t, label: t }))}
          />
        </FilterBar>

        {(searching || found.length > 0) && (
          <Section className="pf-section" aria-labelledby="more">
            <SectionTitle id="more" title={searching ? tr("Found") : tr("More projects")} label={found.length === 1 ? tr("1 project") : tr("{n} projects", { n: found.length })} />
            {found.length > 0 ? (
              <div className="cards-2 cards-3">{found.map((p) => card(p))}</div>
            ) : (
              <p className="list-none">{tr("Nothing matches that.")} <button type="button" className="pill" onClick={clear}>{tr("Show all projects")}</button></p>
            )}
          </Section>
        )}
      </div>

      <Modal open={!!openProject} onClose={close} aria-labelledby={PROJECT_DETAILS_TITLE_ID} className="project-modal">
        {openProject && (
          <ProjectDetails key={openProject.slug} project={toCardInfo(openProject)} relatedCount={openProject.relatedCount} autoPlay={playOnOpen} onClose={close} />
        )}
      </Modal>
    </>
  );
}
