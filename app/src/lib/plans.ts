/** The freelance packages: on the desk's poster and computer, and on the portfolio page. Prices in euros. */
const packages = [
  { n: "Online Presence", t: "Get your business online.", p: 1299, c: 199, f: ["Custom-designed website", "Mobile-friendly layout", "Contact form", "Deployment and domain"] },
  { n: "Business Tools", t: "Make your website work for your business.", p: 3499, c: 399, f: ["All of Online Presence", "Interactive features", "Third-party integrations", "Custom forms, workflows"] },
  { n: "Custom Software", t: "Something built around how you work.", p: 6899, c: 699, f: ["Tailored application", "Database and backend", "API integrations", "Quote for your needs"] },
];

/** how often the care fee is paid: "year" or "month" */
export const CARE_PER = "year";

export const eur = (n: number) => "€" + n.toLocaleString("en-US");

export const PLANS = packages.map((p) => ({
  ...p,
  price: eur(p.p),
  careYear: `${eur(p.c)} / ${CARE_PER}`,
  care: `+ ${eur(p.c)} a ${CARE_PER} for updates, backups and small changes`,
}));
