// RSS feed of the published posts: /rss.xml, and /fi/rss.xml in Finnish
import type { APIRoute } from "astro";

import { bothLanguages, lang, link as to, tr } from "../../lib/i18n";
import { getPublishedPosts } from "../../lib/content";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[c] ?? c);

export function getStaticPaths() {
  return bothLanguages();
}

export const GET: APIRoute = async ({ site, url }) => {
  const origin = (site ?? url).origin;
  const posts = await getPublishedPosts();
  const items = posts
    .map((p) => {
      const link = `${origin}${to(`/blog/${p.id}/`)}`;
      return `    <item>
      <title>${esc(p.data.title)}</title>
      <link>${link}</link>
      <guid>${link}</guid>
      <description>${esc(p.data.description)}</description>
      <pubDate>${p.data.date.toUTCString()}</pubDate>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(tr("My Workstation: by Luara Silva"))}</title>
    <link>${origin}${to("/")}</link>
    <description>${esc(tr("Engineering notes from my workstation: building systems, full-stack architecture and tools."))}</description>
    <language>${lang()}</language>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
};
