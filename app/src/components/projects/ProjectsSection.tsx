import { useMemo, useEffect, useState } from "react";

import {
  Button,
  Empty,
  Pagination,
  Section,
  Stack,
  Text,
  useFilter,
  usePagination,
  useSearch,
} from "@luarakelly/intrinsic-ui";

import { Sidebar } from "../shell/sidebar/Sidebar";
import { ProjectCard, type ProjectCardData } from "./ProjectsCard";
import { isInProgress } from "../../lib/content-utils";

type Project = ProjectCardData;

type Props = {
  projects: Project[];
  allTags: string[];
};

const PROJECTS_PER_PAGE = 4;

const STATUS_OPTIONS = [
  { label: "All", value: "all" },
  { label: "In Progress", value: "in-progress" },
  { label: "Shipped", value: "shipped" },
] as const;

type StatusValue = (typeof STATUS_OPTIONS)[number]["value"];

export function ProjectsSection({ projects, allTags }: Props) {
  const [activeStatus, setActiveStatus] = useState<StatusValue>("all");

  // "In Progress" covers both "active" and "in-progress"; "Shipped" is a completed project
  const byStatus = useMemo(
    () =>
      activeStatus === "all"
        ? projects
        : activeStatus === "shipped"
          ? projects.filter((p) => p.status === "completed")
          : projects.filter((p) => isInProgress(p.status)),
    [projects, activeStatus],
  );

  const search = useSearch({
    items: byStatus,
    keys: ["title", "description", "stack"],
  });

  const filter = useFilter({
    items: search.results,
    key: "stack",
    mode: "and",
  });

  const pagination = usePagination({
    items: filter.results,
    perPage: PROJECTS_PER_PAGE,
  });

  // back to page 1 whenever the search, tags or status change
  const { reset } = pagination;
  useEffect(() => {
    reset();
  }, [reset, search.query, filter.active, activeStatus]);

  return (
    // the columns come from global.css (.listing-columns): the filters as wide as the home page's articles
    <div className="listing-layout">
      <Section
        columns="var(--layout-cols)"
        gap="7"
        className="listing-columns"
      >
        <h2 className="sr-only">Projects</h2>

        <Sidebar
          totalCount={filter.results.length}
          countLabel="project"
          search={{
            value: search.query,
            onChange: search.setQuery,
            placeholder: "Search...",
            label: "Search projects",
          }}
          allTags={allTags}
          activeTags={filter.active}
          tagsLabel="TECH &amp; TOOLS"
          onTagToggle={filter.toggle}
          onClearTags={filter.hasActive ? filter.clear : undefined}
          extraActiveFilters={activeStatus === "all" ? 0 : 1}
        >
          {/* STATUS — injected via extension slot */}
          <Stack gap="2">
            <Text className="font-mono text-xs text-muted">STATUS</Text>

            <Stack direction="row" wrap="wrap" gap="2">
              {STATUS_OPTIONS.map(({ label, value }) => (
                <Button
                  key={value}
                  onClick={() => setActiveStatus(value)}
                  aria-pressed={activeStatus === value}
                  className={[
                    "filter-chip text-sm border rounded-md",
                    activeStatus === value
                      ? "text-accent border-accent"
                      : "text-muted",
                  ].join(" ")}
                >
                  {label}
                </Button>
              ))}
            </Stack>
          </Stack>
        </Sidebar>

        <Stack gap="4">
          {pagination.paginated.length > 0 ? (
            <ul className="projects-grid">
              {pagination.paginated.map((project) => (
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

          {pagination.totalPages > 1 && (
            <Pagination
              currentPage={pagination.page}
              hasPrevious={pagination.hasPrevious}
              hasNext={pagination.hasNext}
              onPrevious={pagination.goPrevious}
              onNext={pagination.goNext}
              previousLabel="← Previous"
              nextLabel="Next →"
              currentLabel={`${pagination.page} / ${pagination.totalPages}`}
            />
          )}
        </Stack>
      </Section>
    </div>
  );
}
