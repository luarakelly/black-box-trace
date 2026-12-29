import { ArrowRight, FolderGit2 } from "lucide-react";

import { Aside, Card, Grid, List, Section, Text } from "@luarakelly/intrinsic-ui";
import { tr } from "../../lib/i18n";

type Link = { href: string; title: string };

export type ArticleAsideProps = {
  project?: Link;
  next:
    | { kind: "series"; series: string; part: number; link: Link }
    | { kind: "related"; links: Link[] }
    | { kind: "next"; link: Link }
    | { kind: "none" };
};

/**
 * Right column of an article: the project it belongs to, then what to read next (the next part of its
 * series, related articles, or simply the next article). Chosen by readingNext() in lib/content-utils.
 * Each link is a card. Beside the article it sticks under the site header; under the article (narrow
 * screens) the groups sit side by side when there is room.
 */
export function ArticleAside({ project, next }: ArticleAsideProps) {
  const heading =
    next.kind === "series" ? tr("Next in the series · Part {n}", { n: next.part })
    : next.kind === "related" ? tr("Related reading")
    : tr("Next article");
  const links = next.kind === "related" ? next.links : next.kind === "none" ? [] : [next.link];

  return (
    <Aside sticky gap="0" className="article-aside" aria-label={tr("More from the lab")}>
      <Grid minColumnWidth="min(100%, 16rem)" gap="5" alignContent="start">
        {project && (
          <Section gap="2" className="article-aside-group">
            <Text as="h2" className="article-aside-label">{tr("Related project")}</Text>
            <Card as="a" href={project.href} direction="row" align="center" wrap="nowrap" gap="3" className="article-aside-link">
              <FolderGit2 size={18} aria-hidden="true" />
              <span>{project.title}</span>
            </Card>
          </Section>
        )}
        {links.length > 0 && (
          <Section gap="2" className="article-aside-group">
            <Text as="h2" className="article-aside-label">{heading}</Text>
            {next.kind === "series" && <Text as="p" className="article-aside-series">{next.series}</Text>}
            <List gap="2">
              {links.map((l) => (
                <li key={l.href}>
                  <Card as="a" href={l.href} direction="row" align="center" justify="space-between" wrap="nowrap" gap="3" className="article-aside-link">
                    <span>{l.title}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Card>
                </li>
              ))}
            </List>
          </Section>
        )}
      </Grid>
    </Aside>
  );
}
