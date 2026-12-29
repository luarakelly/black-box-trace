import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { CASES, EXAMPLES } from "../../components/portfolio/CaseCard";
import { PATH } from "../path";
import { eur, FEATURES, PACKAGES, PLANS, TAGS } from "../plans";
import { TOUR } from "../tour";
import fi from "./fi";
import { link, readPath, tr } from ".";

const SRC = join(__dirname, "../..");
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : /\.(tsx?|astro|js)$/.test(e.name) && !/test/.test(e.name) ? [join(dir, e.name)] : []));
/** the texts written as tr("…") anywhere in the code */
const written = files(SRC).flatMap((f) => [...readFileSync(f, "utf8").matchAll(/\btr\((?:"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)')/g)].map((m) => (m[1] ?? m[2]).replace(/\\(.)/g, "$1")));
/** and the ones that stand in lists and are translated where they are shown */
const listed = [
  ...CASES, ...Object.values(EXAMPLES).map((e) => ("item" in e ? { ...e.item, context: e.context } : { action: e.action })),
].flatMap((c) => Object.entries(c).filter(([k, v]) => ["helps", "status", "action", "alt", "context"].includes(k) && v).map(([, v]) => String(v)))
  .concat(PATH.flatMap((p) => [p.when, p.gave, p.work, p.study].flatMap((s) => (typeof s === "string" ? s : [s.what, s.where, s.text ?? "", ...(s.links ?? []).map((l) => l.label)]))))
  .concat(PACKAGES.flatMap((p) => [p.name, p.text, ...p.has]), FEATURES.map((f) => f.name), PLANS.flatMap((p) => [p.n, p.t, ...p.f]), TAGS.flatMap((g) => [g.title, ...g.tags.map((t) => t.name)]), TOUR.flatMap((t) => [t.name, t.text]))
  .filter(Boolean);

const slots = (s: string) => [...s.matchAll(/\{\w+\}/g)].map(([m]) => m).sort().join();

afterEach(() => {
  globalThis.words = undefined;
  document.documentElement.lang = "en";
});

describe("Finnish", () => {
  it("has every text of the site", () => {
    expect(written.length).toBeGreaterThan(300);
    expect([...new Set([...written, ...listed])].filter((t) => !(t in fi))).toEqual([]);
  });
  it("keeps the places for names and numbers", () => {
    expect(Object.entries(fi).filter(([en, said]) => slots(en) !== slots(said))).toEqual([]);
  });
  it("is shown on a Finnish page, with its own prices and addresses", () => {
    document.documentElement.lang = "fi";
    globalThis.words = fi;
    expect(tr("{n} services", { n: 2 })).toBe("2 palvelua");
    expect(eur(1499).replace(/\s/g, " ")).toBe("1 499 €");
    expect(link("/#contact")).toBe("/fi/#contact");
  });
  it("reads the language from the address", () => {
    expect(readPath("/fi/about/")).toEqual({ lang: "fi", path: "/about/" });
    expect(readPath("/fi")).toEqual({ lang: "fi", path: "/" });
    expect(readPath("/films")).toEqual({ lang: "en", path: "/films" });
  });
});
