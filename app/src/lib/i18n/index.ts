/**
 * The site in two languages: English at /about, Finnish at /fi/about.
 *
 * The English text stays in the code, and tr("About me") gives it in the language of the page. The Finnish words are in
 * fi.ts. The server knows the language from the address (src/middleware.ts); the browser reads it from <html lang>, and gets the
 * words from /fi/words.js, which only the Finnish pages load. A text without a translation stops the build.
 */
export type Lang = "en" | "fi";
export const LANGS: Lang[] = ["en", "fi"];

declare global {
  var pageLang: (() => Lang | undefined) | undefined;
  var words: Record<string, string> | undefined;
}

export function lang(): Lang {
  const now = typeof document === "undefined" ? globalThis.pageLang?.() : document.documentElement.lang;
  return now === "fi" ? "fi" : "en";
}

/** for dates and numbers */
export const locale = () => (lang() === "fi" ? "fi-FI" : "en-GB");

/** The text in the page's language. {name} in it is replaced by `values.name`. */
export function tr(text: string, values: Record<string, string | number> = {}): string {
  let said = text;
  if (lang() === "fi") {
    const word = globalThis.words?.[text];
    if (word === undefined && typeof document === "undefined") throw new Error(`No Finnish for "${text}" (src/lib/i18n/fi.ts)`);
    said = word ?? text;
  }
  return said.replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole));
}

/** An address of this site ("/about", "/#contact") in the page's language, or in `to`. */
export const link = (path: string, to = lang()) => (to === "fi" ? `/fi${path}` : path);

/** The language of an address, and the address without it. */
export function readPath(pathname: string): { lang: Lang; path: string } {
  const found = /^\/fi(\/.*)?$/.exec(pathname);
  return found ? { lang: "fi", path: found[1] || "/" } : { lang: "en", path: pathname };
}

/** getStaticPaths() of a page that is in both languages: src/pages/[...lang]/ */
export const bothLanguages = () => LANGS.map((l) => ({ params: { lang: l === "en" ? undefined : l } }));
