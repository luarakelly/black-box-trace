import { Stack, Text } from "@luarakelly/intrinsic-ui";

import { Eye } from "lucide-react";
import { link, tr } from "../../lib/i18n";

/**
 * `helps` says what the work does for the business: more customers, more money or less time spent, at least one of
 * them. It promises only what the work is made for until there are real results to tell.
 * On the picture's corner stands the `status`, or else Preview, when there is one to open (`href`: the whole card opens it); `action` says what the client gets, on a button to the
 * booking with `pick` (ids from plans.ts) already chosen. `screen` puts the picture on a screen; without it, it fills its place.
 */
export type Case = { name: string; helps: string; href?: string; status?: string; action?: string; pick?: string; image?: string; alt?: string; screen?: boolean };

const autohuolto: Case = {
  name: "Valkeakosken Autohuolto",
  helps: "A proposal to help the garage get more customers with online booking added in one tap, and save time on phone calls.",
  image: "/projects/autohuolto.webp",
  screen: true,
  alt: "The garage's website on a laptop, with the building behind the headline",
  href: "/desk/sites/garage.html",
  action: "Make booking simple for your clients",
  pick: "fullstack,booking",
};
const wedding: Case = {
  name: "J&L Häät",
  helps: "Made to save time before the wedding: guests find what they need on one website, instead of asking.",
  status: "In progress",
  action: "Give your guests all the answers",
  pick: "basic",
  image: "/projects/haat.svg",
  alt: "",
};
/** a hackathon project, and its badge says so: it stands with the freelance work to show an assistant that knows the customer's own data */
const money: Case = {
  name: "S-Money Coach",
  helps: "Made with a team for S-Pankki's challenge: customers ask about their own money in a chat, and get an answer with real numbers.",
  image: "/projects/s-money.webp",
  alt: "The S-Money Coach app on two phones: the bonus on the home screen, and the coach asking what you would like to do",
  status: "Hackathon project",
  href: "/projects?project=s-money-coach",
  action: "Add a chat assistant to your app",
  pick: "fullstack,chatbot",
};

/** the freelance showcase on the first page */
export const CASES: Case[] = [autohuolto, wedding, money];

/** what the services page shows as an example of each service: the freelance work, and a project from the projects page (`project`) where there is none yet */
export const EXAMPLES = {
  autohuolto: { item: autohuolto, context: "A proposal for a garage in Valkeakoski. I designed and built the site." },
  wedding: { item: wedding, context: "Freelance work, in progress." },
  mursu: { project: "mursu-sushi", action: "Take orders on your own site", pick: "fullstack,ordering" },
  twinora: { project: "twinora-lab", action: "Build an app for your team", pick: "fullstack" },
} satisfies Record<string, Example>;
export type Example = { item: Case; context: string } | { project: string; action: string; pick: string };

/** a project of mine opens in the page's language; a client's site has its own */
export const own = (href: string) => (href.startsWith("/projects") ? link(href) : href);

/** A client's work as a card on the wall that says how it helps them; the title and text are as on a featured project (ProjectCard). */
export function CaseCard({ item: { name, helps, href, status, action, pick, image, alt, screen } }: { item: Case }) {
  return (
    <>
      <div className="project-preview" data-screen={screen || undefined}>
        <span className="card-badge case-badge">{status ? tr(status) : <><Eye size={14} aria-hidden="true" /> {tr("Preview")}</>}</span>
        {image && <img src={image} alt={alt && tr(alt)} loading="lazy" />}
      </div>
      <Stack gap="3" className="px-4 pt-4 grow pf-work-body">
        <Text as="h3" className="font-mono text-lg font-medium">{href ? <a className="project-open" href={own(href)}>{name}</a> : name}</Text>
        <Text className="text-body text-sm text-muted leading-relaxed">{tr(helps)}</Text>
      </Stack>
      {action && pick && (
        <Stack align="flex-start" className="project-foot px-4 pb-4">
          <a href={link(`/services?pick=${pick}#book`)} data-pick={pick} className="btn-accent pf-book">{tr(action)}</a>
        </Stack>
      )}
    </>
  );
}
