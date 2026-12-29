import { lang } from "./i18n";

// Contact links and files shared by the header, footer and home page.
export const SITE = {
  name: "My Workstation",
  repo: "https://github.com/luarakelly/black-box-trace",
  url: "https://engineering-journal.lua-kellly.workers.dev",
  owner: "Luara Silva",
  github: "https://github.com/luarakelly",
  githubUser: "luarakelly",
  linkedin: "https://www.linkedin.com/in/luara-kelly-silva/",
  youtube: "" as string, // the channel's address: until it is here, the strap on the first page says "Coming soon"
  email: "lua.kellly@gmail.com",
} as const;

/** my CV in the page's language */
export const cvFile = () => (lang() === "fi" ? "/cv/Luara_Silva_CV_suomi.pdf" : "/cv/Luara_Silva_CV.pdf");
