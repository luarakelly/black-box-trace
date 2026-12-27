/**
 * The services page's offer: what I help with, how it goes, the two basic services, the additional services,
 * the freelance cases shown as examples, and the frequent questions. Prices in euros.
 */

export const eur = (n: number) => "€" + n.toLocaleString("en-US");

/** a freelance case: shown on the home page's showcase and in the services page's "See an example" */
export type Case = {
  id: string;
  name: string;
  text: string;
  /** a picture of the work, 2:1, and the colour of its background: the card fills the room around it with that colour
   * when the picture is made shorter to fit the screen; a case not ready to show has none, and shows an empty frame */
  image?: string;
  alt?: string;
  bg?: string;
  /** where Preview goes (opens in a new tab) */
  preview?: string;
  /** said instead of Preview while there is nothing to see */
  status?: string;
  /** the button: what this kind of work does for a client */
  cta?: string;
};

export const CASES: Record<string, Case> = {
  garage: {
    id: "garage",
    name: "Valkeakosken Autohuolto",
    text: "A proposal to help the garage get more customers with online booking added in one tap, and save time on phone calls.",
    image: "/projects/autohuolto-device.webp",
    alt: "The garage's website on a tablet, with the building behind the headline",
    bg: "#dfe2e0",
    preview: "/desk/sites/garage.html",
    cta: "Make booking simple for your clients",
  },
  wedding: {
    id: "wedding",
    name: "J&S Häät",
    text: "Made to save time before the wedding: guests find what they need on one website, instead of asking.",
    image: "/projects/jshaat.svg",
    alt: "A drawing of a bride and groom holding hands between two laurel branches",
    bg: "#f3ecdd",
    status: "In progress",
    cta: "Give your guests all the answers",
  },
  sushi: {
    id: "sushi",
    name: "Mursu Sushi",
    text: "A team project: guests order online and follow the order live, instead of calling. I built the live tracking and the page the staff use.",
    image: "/projects/mursu-sushi.webp",
    alt: "The Mursu Sushi ordering site",
    preview: "https://mursu-sushi-restaurant.vercel.app/",
    cta: "Take orders on your own site",
  },
  twinora: {
    id: "twinora",
    name: "Twinora Lab",
    text: "A plant room scanned in 3D, with every piece of equipment named and its papers in one place. The AI that answers questions runs on the company's own computers.",
    image: "/projects/twinora.webp",
    alt: "The scanned boiler room in Twinora",
    preview: "https://twinora-lab.onrender.com/facilities/valmet/areas",
    cta: "Put your company's information in one place",
  },
  smoney: {
    id: "smoney",
    name: "S-Money Coach",
    text: "Built in one weekend for S-Pankki's challenge at Junction: an AI coach that helps people understand their own money.",
    image: "/projects/s-money.svg",
    alt: "A phone showing a spending chart, a stack of coins and a speech bubble with a rising line",
    bg: "#dfe7d6",
    status: "Junction 2026",
    cta: "Help your customers with AI",
  },
};

/** the home page's freelance showcase, in order */
export const SHOWCASE = [CASES.garage, CASES.wedding, CASES.smoney];

export type Help = { icon: "window" | "layers" | "factory" | "plug"; name: string; text: string; tone: string; example: string };

export const HELP: Help[] = [
  { icon: "factory", name: "Automating company systems", text: "Work your team still copies by hand gets done by the system.", tone: "orange", example: "twinora" },
  { icon: "window", name: "Websites", text: "A clear site that people find, understand and can use on any phone.", tone: "green", example: "wedding" },
  { icon: "layers", name: "Full-stack applications", text: "Your customers order or book on the site, and you manage it all on one page.", tone: "blue", example: "sushi" },
  { icon: "plug", name: "Integration or refactoring", text: "A new part for the site you already have, such as booking or a chatbot. Or a rebuild of old code, such as WordPress to React.", tone: "purple", example: "garage" },
];

export const STEPS = [
  { name: "Discovery and scope", text: "We find the real problem and the smallest version that solves it." },
  { name: "Build and iterate", text: "You see a working demo every week and say what to change." },
  { name: "Handover and docs", text: "You get clean code, a working site and instructions in plain words." },
];

export type Package = { id: string; name: string; text: string; price: number; fee: number; features: string[]; freeExtras: number };

export const PACKAGES: Package[] = [
  {
    id: "basic",
    name: "Basic website",
    text: "Get your business online, with 1 to 5 pages",
    price: 799,
    fee: 199,
    features: ["Tailored design", "Looks good on every screen", "External contact form and/or booking", "Online at your own address"],
    freeExtras: 0,
  },
  {
    id: "fullstack",
    name: "Full-stack web application",
    text: "Make your website work for your business, with up to 10 pages",
    price: 1499,
    fee: 299,
    features: ["Everything in Basic website", "A server, set up and managed for you", "A database that stores and backs up your company data", "1 additional service of your choice included"],
    freeExtras: 1,
  },
];

export type ExtraIcon =
  | "mail" | "bell" | "calendar" | "clipboard" | "bag" | "card" | "pin" | "userCog" | "database" | "users"
  | "languages" | "phone" | "screens" | "chat" | "box";

/** an additional service; `included` ones are part of every site and can't be removed */
export type Extra = { id: string; name: string; price: number; icon: ExtraIcon; included?: boolean };

export const EXTRAS: Extra[] = [
  { id: "email", name: "Email confirmation", price: 149, icon: "mail" },
  { id: "alerts", name: "Alerts", price: 199, icon: "bell" },
  { id: "booking", name: "Internal booking", price: 399, icon: "calendar" },
  { id: "ordering", name: "Ordering", price: 499, icon: "clipboard" },
  { id: "cart", name: "Shopping cart", price: 299, icon: "bag" },
  { id: "payments", name: "Payments", price: 399, icon: "card" },
  { id: "tracking", name: "Live order tracking", price: 299, icon: "pin" },
  { id: "admin-front", name: "Admin management: front end", price: 499, icon: "userCog" },
  { id: "admin-back", name: "Admin management: back end", price: 499, icon: "database" },
  { id: "users-front", name: "User management: front end", price: 499, icon: "users" },
  { id: "users-back", name: "User management: back end", price: 499, icon: "database" },
  { id: "language", name: "One more language", price: 199, icon: "languages" },
  { id: "pwa", name: "Downloadable web app (PWA)", price: 99, icon: "phone" },
  { id: "screens", name: "Adapts to every screen", price: 0, icon: "screens", included: true },
  { id: "chatbot", name: "Chatbot", price: 499, icon: "chat" },
  { id: "3d", name: "3D animation", price: 499, icon: "box" },
];

/** one more app for another role in the company, charged per app */
export const INTERNAL_APP_PRICE = 1099;

/** what was chosen, and what it costs */
export type Choice = { pkg: string | null; extras: string[]; apps: number; custom: boolean };

export type Line = { key: string; name: string; price: string; remove?: () => Choice };

/**
 * The cart: one line per thing chosen, the price and the monthly fee. A package with free extras makes the
 * priciest extras chosen free ("Included"), the best deal for the client.
 */
export function summarize(c: Choice) {
  const pkg = PACKAGES.find((p) => p.id === c.pkg) ?? null;
  const chosen = EXTRAS.filter((e) => c.extras.includes(e.id) && !e.included);
  const free = new Set([...chosen].sort((a, b) => b.price - a.price).slice(0, pkg?.freeExtras ?? 0).map((e) => e.id));
  const lines: Line[] = [];
  if (pkg) lines.push({ key: pkg.id, name: pkg.name, price: eur(pkg.price), remove: () => ({ ...c, pkg: null }) });
  for (const e of chosen) {
    lines.push({ key: e.id, name: e.name, price: free.has(e.id) ? "Included" : eur(e.price), remove: () => ({ ...c, extras: c.extras.filter((x) => x !== e.id) }) });
  }
  if (c.apps > 0) {
    lines.push({ key: "apps", name: `${c.apps} internal app${c.apps > 1 ? "s" : ""}`, price: eur(c.apps * INTERNAL_APP_PRICE), remove: () => ({ ...c, apps: 0 }) });
  }
  if (c.custom) lines.push({ key: "custom", name: "Custom feature", price: "Ask for a price", remove: () => ({ ...c, custom: false }) });
  const total = (pkg?.price ?? 0) + chosen.filter((e) => !free.has(e.id)).reduce((s, e) => s + e.price, 0) + c.apps * INTERNAL_APP_PRICE;
  return { pkg, lines, free, total, fee: pkg?.fee ?? 0, count: lines.length, price: eur(total) + (c.custom ? " + custom feature" : "") };
}

export const FAQ = [
  {
    q: "Is the price I see the final price?",
    a: "Yes, for everything with a price on this page. A custom feature gets its own price after we talk. Before we start I send you the full price in writing, and nothing changes without your yes.",
  },
  {
    q: "What is the monthly fee for?",
    a: "It keeps your site online and safe: the hosting, security updates, backups, and small changes such as new texts, photos or opening hours. Bigger new parts are priced on their own.",
  },
  {
    q: "Which additional service is included in the full-stack package?",
    a: "Any one you choose. When you pick more than one, the most expensive of them is the one included.",
  },
  {
    q: "What is the difference between an external and an internal booking?",
    a: "An external booking connects your site to a booking service you already use, or a simple form that sends you an email. An internal booking is your own booking system inside your site: the times are saved in your database and you manage them on your own page.",
  },
  {
    q: "What is the difference between front end and back end?",
    a: "The front end is what people see and use: the pages, buttons and forms. The back end is the server and database behind them, which keep the data safe and follow your rules. For example, admin management needs both: a page to manage things on, and a back end that saves them.",
  },
  {
    q: "Can you add something to the website I already have?",
    a: "Yes. That is what Integration or refactoring is for: a new part such as booking or a chatbot, or a rebuild of old code. Tell me what you have when we talk, and I will tell you what is possible.",
  },
  {
    q: "Will I see the work before it is finished?",
    a: "Yes. You see a working demo every week and tell me what to change, so there are no surprises at the end.",
  },
  {
    q: "What do I get at the end?",
    a: "Your site online at your own address, the code, and instructions in plain words for the things you want to change yourself.",
  },
  {
    q: "Which languages can we speak?",
    a: "English, Portuguese, Finnish or Spanish.",
  },
];
