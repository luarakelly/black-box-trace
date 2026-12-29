/** My path: in the notebook on the About page (components/portfolio/About.tsx) and in the notebook on the 3D desk (components/desk/desk-scene.js). */
// The dates and facts here are from the CV (public/cv/Luara_Silva_CV.pdf): keep them in step

export type Step = { what: string; where: string; text?: string; links?: { href: string; label: string }[] };

/** newest first, and each starts with what it taught me: what I worked with and what I studied at the same time stand side by side */
export const PATH: { when: string; work: Step; study: Step; gave: string }[] = [
  {
    when: "Now",
    work: { what: "Freelance web developer", where: "Helsinki, since 2026", text: "Building websites and business tools.", links: [{ href: "/#work", label: "See my work" }, { href: "/services", label: "My services" }] },
    study: { what: "B.Eng. in ICT, Software Engineering", where: "Metropolia UAS, 2025 – 2028", text: "162 of 240 credits done, average 4.33 out of 5. I graduate in spring 2028." },
    gave: "Here I'm learning to ask first and build after.",
  },
  {
    when: "2024",
    work: { what: "Software Developer Intern", where: "Codemenders Oy, Espoo", text: "Helped three teams, in Finland, India and the UK, reuse the same UI instead of building it again. In a team of three developers, built a frontend SDK that turned code for one website into shared components for different websites, platforms and markets. Worked with JavaScript, REST APIs and unit testing." },
    study: { what: "Vocational Qualification in ICT, Software Development", where: "Omnia" },
    gave: "Here I learned to read old code before I change it.",
  },
  {
    when: "2018 – 2021",
    work: { what: "Biology Teacher", where: "Rede Educacional Decisão, São Paulo", text: "Made biology easier to understand, and improved average test scores by 18%. Taught groups of 20–25 students through practical lab experiments, so they took part more and saw how the subject is used in real life." },
    study: { what: "Postgraduate Specialisation in Microbiology", where: "Faculdade Oswaldo Cruz, 2021" },
    gave: "Here I learned to explain until it is clear.",
  },
  {
    when: "2016 – 2018",
    work: { what: "Laboratory Technician", where: "Microbiology lab, Institute of Botany of São Paulo", text: "Helped protect buyers from fake honey. On full lab days, tested 10–20 samples of honey and other bee products, identified the plants they came from, and reported pass or fail results, so buyers could trust the label. Also assisted master's and doctoral researchers, and wrote my thesis there." },
    study: { what: "B.Sc. in Biology", where: "UNASP, São Paulo, 2017" },
    gave: "Here I learned to test before I believe.",
  },
];
