import { AsyncLocalStorage } from "node:async_hooks";

import { defineMiddleware } from "astro:middleware";

import { readPath, type Lang } from "./lib/i18n";
import fi from "./lib/i18n/fi";

// Pages are built side by side, so each one carries its own language with it (lib/i18n).
const page = new AsyncLocalStorage<Lang>();
globalThis.pageLang = () => page.getStore();
globalThis.words = fi;

export const onRequest = defineMiddleware(({ url }, next) =>
  page.run(readPath(url.pathname).lang, async () => {
    const response = await next();
    // written to the end in here: what is still being rendered needs the language too
    return new Response(response.body && (await response.arrayBuffer()), response);
  }),
);
