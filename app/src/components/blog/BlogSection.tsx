import { useEffect } from "react";

import { Section } from "../../ui-lib/semantic-wrappers/Section";
import { List } from "../../ui-lib/semantic-wrappers/List";
import { Stack } from "../../ui-lib/primitives/layout/Stack";
import { Text } from "../../ui-lib/primitives/typography/Text";
import { Pagination } from "../../ui-lib/patterns/interactive/Pagination";

import { useSearch } from "../../ui-lib/patterns/hooks/useSearch";
import { useFilter } from "../../ui-lib/patterns/hooks/useFilter";
import { usePagination } from "../../ui-lib/patterns/hooks/usePagination";

import { Sidebar } from "../shell/sidebar/Sidebar";
import { BlogCard } from "./BlogCard";

type Post = {
  slug: string;
  title: string;
  description: string;
  date: string;
  tags: string[];
  readTime: number;
};

type Props = {
  posts: Post[];
  allTags: string[];
};

const POSTS_PER_PAGE = 4;

export function BlogSection({ posts, allTags }: Props) {
  const search = useSearch({
    items: posts,
    keys: ["title", "description", "tags"],
  });

  const filter = useFilter({
    items: search.results,
    key: "tags",
    mode: "and",
  });

  const pagination = usePagination({
    items: filter.results,
    perPage: POSTS_PER_PAGE,
  });

  // back to page 1 whenever the search or tags change
  const { reset } = pagination;
  useEffect(() => {
    reset();
  }, [reset, search.query, filter.active]);

  return (
    <Section
      responsiveColumns={{
        base: "1fr",
        md: "minmax(12rem, 20%) minmax(0, 1fr)",
      }}
      gap="6"
    >
      <h2 className="sr-only">Articles</h2>

      <Sidebar
        totalCount={filter.results.length}
        countLabel="post"
        search={{
          value: search.query,
          onChange: search.setQuery,
          placeholder: "Search...",
          label: "Search articles",
        }}
        allTags={allTags}
        activeTags={filter.active}
        onTagToggle={filter.toggle}
        onClearTags={filter.hasActive ? filter.clear : undefined}
      />

      <Stack gap="4">
        {pagination.paginated.length > 0 ? (
          <List gap="0">
            {pagination.paginated.map((post) => (
              <li key={post.slug}>
                <BlogCard post={post} />
              </li>
            ))}
          </List>
        ) : (
          <Text
            className="font-mono text-sm text-muted px-6"
          >
            No posts match your filters.
          </Text>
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
  );
}