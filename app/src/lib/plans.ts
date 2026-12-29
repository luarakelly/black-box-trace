import { lang, tr } from "./i18n";

/**
 * What I sell and what it costs, in euros: on the services page (the prices, the cart and the booking) and on the
 * desk's poster and computer. Change a price here and it changes everywhere.
 */
export type PackageId = "basic" | "fullstack";
/** what a booking starts from: a package, no idea yet, or nothing: then the features go into a website the client already has */
export type StartId = PackageId | "unsure";

export const PACKAGES = [
  {
    id: "basic",
    name: "Basic website",
    text: "Get your business online, with 1 to 5 pages",
    price: 799,
    fee: 199,
    has: ["Tailored design", "Looks good on every screen", "External contact form and/or booking", "Online at your own address"],
    short: ["Tailored design", "1 to 5 pages", "External form or booking", "Online at your address"],
  },
  {
    id: "fullstack",
    name: "Full-stack web application",
    text: "Make your website work for your business, with up to 10 pages",
    price: 1499,
    fee: 299,
    has: ["Everything in Basic website", "A server, set up and managed for you", "A database that stores and backs up your company data", "1 additional service of your choice included"],
    short: ["All of Basic website", "Server and database", "Up to 10 pages", "1 extra included"],
  },
] as const satisfies readonly { id: PackageId; name: string; text: string; price: number; fee: number; has: readonly string[]; short: readonly string[] }[];

/** built into the client's own system, each with its own price; a full-stack package includes one of them */
export const FEATURES = [
  { id: "email", name: "Email confirmation", price: 149 },
  { id: "alerts", name: "Alerts", price: 199 },
  { id: "booking", name: "Internal booking", price: 399 },
  { id: "ordering", name: "Ordering", price: 499 },
  { id: "cart", name: "Shopping cart", price: 299 },
  { id: "payments", name: "Payments", price: 399 },
  { id: "tracking", name: "Live order tracking", price: 299 },
  { id: "admin-front", name: "Admin management: front end", price: 499 },
  { id: "admin-back", name: "Admin management: back end", price: 499 },
  { id: "users-front", name: "User management: front end", price: 499 },
  { id: "users-back", name: "User management: back end", price: 499 },
  { id: "language", name: "One more language", price: 199 },
  { id: "pwa", name: "Downloadable web app (PWA)", price: 99 },
  { id: "screens", name: "Adapts to every screen", price: 199 },
  { id: "chatbot", name: "Chatbot", price: 499 },
  { id: "3d", name: "3D animation", price: 499 },
] as const;
export type FeatureId = (typeof FEATURES)[number]["id"];

/** the features that do a job by themselves: on the services page they have a tab of their own */
export const AUTOMATIONS: readonly FeatureId[] = ["email", "alerts", "booking", "ordering", "payments", "tracking", "chatbot"];

/** Both packages adapt to every screen already: this one is only for a website the client already has. */
export const inPackage = (c: Choice, id: FeatureId) => id === "screens" && !!packageOf(c.start);

/** one more app for people inside a company, for example one for each role; the first app is the full-stack package */
export const APP_PRICE = 1099;
export const MAX_APPS = 9;

export const eur = (n: number) => (lang() === "fi" ? `${n.toLocaleString("fi-FI")}\u00a0€` : "€" + n.toLocaleString("en-US"));

export type Choice = { start: StartId | null; features: FeatureId[]; custom: boolean; /** an automation made to order */ automation: boolean; apps: number };
export const NOTHING: Choice = { start: null, features: [], custom: false, automation: false, apps: 0 };

export const packageOf = (id: StartId | null) => PACKAGES.find((p) => p.id === id);
export const isEmpty = (c: Choice) => !packageOf(c.start) && !c.features.length && !c.custom && !c.automation && !c.apps;

/** A feature runs on a server, so with a basic website it moves the choice up to the full-stack package. */
export function toggleFeature(c: Choice, id: FeatureId): Choice {
  if (inPackage(c, id)) return c;
  const features = c.features.includes(id) ? c.features.filter((f) => f !== id) : [...c.features, id];
  return { ...c, features, start: features.length && c.start === "basic" ? "fullstack" : c.start === "unsure" ? null : c.start };
}

/** An internal app is an additional one, so it comes on top of the full-stack package. */
export const setApps = (c: Choice, apps: number): Choice => ({ ...(apps && c.start !== "fullstack" ? chooseStart(c, "fullstack") : c), apps });

/** The basic website lets go of the features and apps it can't run; choosing the same package again lets go of it. */
export function chooseStart(c: Choice, id: StartId): Choice {
  if (id === c.start) return { ...c, start: null, apps: 0 };
  if (id === "unsure") return { ...NOTHING, start: "unsure" };
  return { ...c, start: id, features: id === "basic" ? [] : c.features.filter((f) => f !== "screens"), apps: id === "basic" ? 0 : c.apps };
}

export type Line = { id: string; name: string; price: number | null; free?: boolean };

/** The chosen things line by line, and the sum. Of the features in a full-stack package, the most expensive is free. */
export function quote(c: Choice) {
  const pack = packageOf(c.start);
  const chosen = FEATURES.filter((f) => c.features.includes(f.id));
  const free = c.start === "fullstack" ? [...chosen].sort((a, b) => b.price - a.price)[0]?.id : undefined;
  const lines: Line[] = [];
  if (pack) lines.push({ id: pack.id, name: tr(pack.name), price: pack.price });
  for (const f of chosen) lines.push({ id: f.id, name: tr(f.name), price: f.id === free ? 0 : f.price, free: f.id === free });
  if (c.apps) lines.push({ id: "apps", name: c.apps === 1 ? tr("1 additional app") : tr("{n} additional apps", { n: c.apps }), price: c.apps * APP_PRICE });
  if (c.automation) lines.push({ id: "automation", name: tr("Custom automation"), price: null });
  if (c.custom) lines.push({ id: "custom", name: tr("Custom feature"), price: null });
  return { lines, total: lines.reduce((sum, l) => sum + (l.price ?? 0), 0), fee: pack?.fee ?? 0, asks: [c.automation && tr("custom automation"), c.custom && tr("custom feature")].filter(Boolean).join(" + ") };
}

/** "€1,499", with what is made to order named beside it, because its price comes later */
export function priceText({ total, asks }: { total: number; asks: string }) {
  if (!asks) return eur(total);
  return total ? `${eur(total)} + ${asks}` : tr("Price on request");
}

/** Reads a link's choice, for example "fullstack,booking" (/services?pick=fullstack,booking#book). */
export function readPick(pick: string | null | undefined): Choice {
  const ids = (pick ?? "").split(",");
  let c: Choice = { ...NOTHING, start: PACKAGES.find((p) => ids.includes(p.id))?.id ?? null };
  for (const f of FEATURES) if (ids.includes(f.id)) c = toggleFeature(c, f.id);
  return c;
}

/** the lowest price of the automations, or of all the other features */
const lowest = (automation: boolean) => eur(Math.min(...FEATURES.filter((f) => AUTOMATIONS.includes(f.id) === automation).map((f) => f.price)));

/** the desk's poster and computer: two packages, the automations and the other features, in few words. On the poster the last one is small print. */
export const PLANS = [
  ...PACKAGES.map((p) => ({ n: p.name.replace("application", "app"), t: `${p.text}.`, price: eur(p.price), from: false, f: p.short, care: `${eur(p.fee)} / ${tr("month")}` })),
  { n: "Automations", t: "Work that happens by itself, so nobody has to remember it.", price: lowest(true), from: true, f: ["Email and alerts", "Booking and ordering", "Payments, live tracking", "Chatbot, or your own"], care: "" },
  { n: "Additional services", t: "Add only what you need.", price: lowest(false), from: true, f: ["Shopping cart", "Admin and user pages", "One more language", "3D animation"], care: "" },
];

/** the services as tags on the desk's poster: no prices, the poster adds them up. A tag stands for a package, or for one or more features. */
export type Tag = { id: string; name: string; start?: PackageId; features?: readonly FeatureId[] };
export const TAGS: { title: string; tags: Tag[] }[] = [
  { title: "Start with", tags: PACKAGES.map((p) => ({ id: p.id, name: p.name.replace("application", "app"), start: p.id })) },
  {
    title: "Automations",
    tags: [
      { id: "email", name: "Email confirmation", features: ["email"] },
      { id: "alerts", name: "Alerts", features: ["alerts"] },
      { id: "booking", name: "Booking", features: ["booking"] },
      { id: "ordering", name: "Ordering", features: ["ordering"] },
      { id: "payments", name: "Payments", features: ["payments"] },
      { id: "tracking", name: "Live tracking", features: ["tracking"] },
      { id: "chatbot", name: "Chatbot", features: ["chatbot"] },
    ],
  },
  {
    title: "Add what you need",
    tags: [
      { id: "cart", name: "Shopping cart", features: ["cart"] },
      { id: "admin", name: "Admin pages", features: ["admin-front", "admin-back"] },
      { id: "users", name: "User accounts", features: ["users-front", "users-back"] },
      { id: "language", name: "One more language", features: ["language"] },
      { id: "pwa", name: "App on the phone", features: ["pwa"] },
      { id: "3d", name: "3D animation", features: ["3d"] },
    ],
  },
];
export const isOn = (c: Choice, t: Tag) => (t.start ? c.start === t.start : !!t.features?.every((f) => c.features.includes(f)));
export function toggleTag(c: Choice, t: Tag): Choice {
  if (t.start) return chooseStart(c, t.start);
  const on = isOn(c, t);
  return (t.features ?? []).filter((f) => c.features.includes(f) === on).reduce(toggleFeature, c);
}
/** the services page's address with this choice already made */
export const pickLink = (c: Choice) => `services?pick=${[c.start, ...c.features].filter(Boolean).join(",")}#book`;
