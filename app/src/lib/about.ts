/** The about page's facts, from the CV (public/cv/Luara_Silva_CV.pdf): keep them in step. */

/** the photos on the hero's pile, top first, each with its label */
export const PHOTOS = [
  { id: "me", src: "/about/portrait.webp", alt: "A painted portrait of Luara Silva, smiling", caption: "Luara Silva, Helsinki", width: 760, height: 882 },
  { id: "lab", src: "/about/tubes.webp", alt: "Test tubes with green liquid in a rack, on a wooden table", caption: "My first job was in a botany lab in São Paulo.", width: 720, height: 900 },
  { id: "climbing", src: "/about/shoes.webp", alt: "A pair of blue climbing shoes hanging from a nail", caption: "You'll find me climbing,", width: 720, height: 900 },
  { id: "sewing", src: "/about/sewing.webp", alt: "An old black sewing machine with a spool of green thread", caption: "or at the sewing machine.", width: 720, height: 900 },
];

/** the hackathon projects, by their projects slug, with what the about page says about them */
export const HACKATHONS = [
  { slug: "s-money-coach", text: "Built in one weekend for S-Pankki's challenge: help people understand their own money with AI." },
  { slug: "twinora-lab", text: "It started with Valmet Automation's challenge. Scan a plant room, find and name its equipment, and explore it in the browser." },
  { slug: "groundwork", text: "A terminal tool that takes a project from an idea to a ready foundation: plans, folders, tests and CI/CD." },
];

type Step = { what: string; where: string; did?: string };

/** my path, newest first: the work and the studies of each time, and what that time taught me */
export const PATH: { when: string; work: Step; study: Step; learned: string }[] = [
  {
    when: "Now",
    work: { what: "Freelance web developer", where: "Helsinki, since 2025", did: "Websites and business tools." },
    study: {
      what: "B.Eng. in ICT, Software Engineering",
      where: "Metropolia UAS, 2025 – 2028",
      did: "137 of 240 credits done, average 4.46 out of 5. I graduate in spring 2028.",
    },
    learned: "Here I'm learning to ask first and build after.",
  },
  {
    when: "2024",
    work: {
      what: "Software Developer Intern",
      where: "Codemenders Oy, Espoo",
      did: "Built SDK features with JavaScript and REST APIs, cleaned up older code and wrote unit tests, in an Agile team.",
    },
    study: { what: "Vocational Qualification in ICT, Software Development", where: "Omnia" },
    learned: "Here I learned to read old code before I change it.",
  },
  {
    when: "2018 – 2021",
    work: { what: "Biology Teacher", where: "Rede Educacional Decisão, São Paulo", did: "Turned difficult science into lessons that different people could follow." },
    study: { what: "Postgraduate Specialisation in Microbiology", where: "Faculdade Oswaldo Cruz, 2021" },
    learned: "Here I learned to explain until it is clear.",
  },
  {
    when: "2016 – 2018",
    work: { what: "Laboratory Technician", where: "Institute of Botany of São Paulo", did: "Tested honey samples and reported the results used on product labels." },
    study: { what: "B.Sc. in Biology", where: "UNASP, São Paulo, 2017" },
    learned: "Here I learned to test before I believe.",
  },
];

export const LANGUAGES = [
  { name: "Portuguese", level: "Native" },
  { name: "English", level: "Fluent" },
  { name: "Finnish", level: "Intermediate (B2)" },
  { name: "Spanish", level: "Conversational" },
];

export const STACK = [
  { name: "Programming", items: "TypeScript, JavaScript, Python, Java, SQL" },
  { name: "Frontend", items: "React" },
  { name: "Backend and data", items: "Node.js, Express, FastAPI, PostgreSQL, MySQL, SQLite" },
  { name: "AI", items: "RAG, semantic search, LLM APIs" },
  { name: "Testing", items: "Vitest, pytest, Mocha, Playwright" },
  { name: "Delivery", items: "Git, Docker, GitHub Actions, pnpm, npm" },
];
