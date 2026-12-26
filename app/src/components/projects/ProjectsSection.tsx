import { useEffect, useMemo, useRef, useState } from "react";

import { Button, Collection, Empty, Modal, Pagination, Section, Stack, Text, step, useHookCollection } from "@luarakelly/intrinsic-ui";

import { Sidebar } from "../shell/sidebar/Sidebar";
import { ProjectCard, toCardInfo, type ProjectCardData } from "./ProjectsCard";
import { PROJECT_DETAILS_TITLE_ID, ProjectDetails } from "./ProjectDetails";
import { isInProgress } from "../../lib/content-utils";

type Project = ProjectCardData;

type Props = {
  projects: Project[];
};

const PROJECTS_PER_PAGE = 4;

/** the status chips; "All" clears the status filter */
const STATUS_OPTIONS = [
  { label: "In Progress", value: "in-progress" },
  { label: "Shipped", value: "shipped" },
] as const;

export function ProjectsSection({ projects }: Props) {
  // "In Progress" covers both "active" and "in-progress"; "Shipped" is a completed project
  const withGroup = useMemo(
    () =>
      projects.map((p) => ({
        ...p,
        statusGroup: p.status === "completed" ? "shipped" : isInProgress(p.status) ? "in-progress" : "other",
      })),
    [projects],
  );

  // status (one at a time), then search, then tech (a project needs every chosen one), then pages;
  // any change goes back to page 1
  const list = useHookCollection(withGroup, {
    status: step.filter({ key: "statusGroup", multiple: false }),
    search: step.search({ keys: ["title", "description", "stack"] }),
    tech: step.filter({ key: "stack", mode: "and" }),
    page: step.paginate({ perPage: PROJECTS_PER_PAGE }),
  });
  const { status, search, tech, page } = list;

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
    // the columns come from global.css (.listing-columns): the filters as wide as the home page's articles
    <div className="listing-layout">
      <Section
        columns="var(--layout-cols)"
        gap="7"
        className="listing-columns"
      >
        <Text as="h2" className="sr-only">Projects</Text>

        {/* on paper, as on the blog: the labels on tape, the chips as paper tiles */}
        <Sidebar
          paper
          totalCount={list.count}
          countLabel="project"
          search={{
            value: search.query,
            onChange: search.setQuery,
            placeholder: "Search...",
            label: "Search projects",
          }}
          allTags={tech.options}
          activeTags={tech.active}
          tagsLabel="Tech & tools"
          onTagToggle={tech.toggle}
          onClearTags={tech.hasActive ? tech.clear : undefined}
          extraActiveFilters={status.active.length}
        >
          {/* STATUS: added to the sidebar as its children */}
          <Stack gap="2">
            <Text className="tape text-xs">Status</Text>

            <Stack direction="row" wrap="wrap" gap="2">
              {[{ label: "All", value: null }, ...STATUS_OPTIONS].map(({ label, value }) => {
                const pressed = value === null ? !status.hasActive : status.isActive(value);
                return (
                  <Button
                    key={label}
                    onClick={() => (value === null ? status.clear() : status.set([value]))}
                    aria-pressed={pressed}
                    className={[
                      "filter-chip text-sm border rounded-md",
                      pressed ? "text-accent border-accent" : "text-muted",
                    ].join(" ")}
                  >
                    {label}
                  </Button>
                );
              })}
            </Stack>
          </Stack>
        </Sidebar>

        <Stack gap="4">
          {page.results.length > 0 ? (
            <Collection className="projects-grid">
              {page.results.map((project) => (
                <ProjectCard key={project.slug} project={project} onOpen={() => open(project.slug)} onPlay={() => open(project.slug, true)} />
              ))}
            </Collection>
          ) : (
            <Empty role="status" className="font-mono text-sm px-6 py-6">
              No projects match your filters.
            </Empty>
          )}

          {page.totalPages > 1 && (
            <Pagination
              currentPage={page.page}
              hasPrevious={page.hasPrevious}
              hasNext={page.hasNext}
              onPrevious={page.goPrevious}
              onNext={page.goNext}
              previousLabel="← Previous"
              nextLabel="Next →"
              currentLabel={`${page.page} / ${page.totalPages}`}
            />
          )}
        </Stack>
      </Section>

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
    </div>
  );
}
