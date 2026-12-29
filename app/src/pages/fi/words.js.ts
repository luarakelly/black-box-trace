// The Finnish words for the browser: only the Finnish pages load this (layouts/BaseLayout.astro, desk.astro)
import type { APIRoute } from "astro";

import fi from "../../lib/i18n/fi";

export const GET: APIRoute = () =>
  new Response(`globalThis.words=${JSON.stringify(fi)}`, { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
