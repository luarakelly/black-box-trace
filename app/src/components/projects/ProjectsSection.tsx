import { useMemo } from "react";

import { Button, Empty, Pagination, Section, Stack, Text, step, useHookCollection } from "@luarakelly/intrinsic-ui";

import { Sidebar } from "../shell/sidebar/Sidebar";
import { ProjectCard, type ProjectCardData } from "./ProjectsCard";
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

  return (
    // the columns come from global.css (.listing-columns): the filters as wide as the home page's articles
    <div className="listing-layout">
      <Section
        columns="var(--layout-cols)"
        gap="7"
        className="listing-columns"
      >
        <Text as="h2" className="sr-only">Projects</Text>

        <Sidebar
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
          tagsLabel="TECH &amp; TOOLS"
          onTagToggle={tech.toggle}
          onClearTags={tech.hasActive ? tech.clear : undefined}
          extraActiveFilters={status.active.length}
        >
          {/* STATUS: added to the sidebar as its children */}
          <Stack gap="2">
            <Text className="font-mono text-xs text-muted">STATUS</Text>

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
            <ul className="projects-grid">
              {page.results.map((project) => (
                <li key={project.slug}>
                  <ProjectCard project={project} />
                </li>
              ))}
            </ul>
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
    </div>
  );
}
