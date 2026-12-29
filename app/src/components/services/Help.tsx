import { useState } from "react";

import { AppWindow, ArrowRight, Factory, Layers, Plug } from "lucide-react";

import { Modal } from "@luarakelly/intrinsic-ui";

import { EXAMPLES, type Example } from "../portfolio/CaseCard";
import { PROJECT_DETAILS_TITLE_ID, ProjectDetails } from "../projects/ProjectDetails";
import { toCardInfo, type ProjectCardData } from "../projects/ProjectsCard";
import { Pile } from "../shell/Pile";

const HELP = [
  { icon: Factory, name: "Automating company systems", text: "Work your team still copies by hand gets done by the system.", tone: "orange", example: EXAMPLES.twinora },
  { icon: AppWindow, name: "Websites", text: "A clear site that people find, understand and can use on any phone.", tone: "green", example: EXAMPLES.wedding },
  { icon: Layers, name: "Full-stack applications", text: "Your customers order or book on the site, and you manage it all on one page.", tone: "blue", example: EXAMPLES.mursu },
  { icon: Plug, name: "Integration or refactoring", text: "A new part for the site you already have, such as booking or a chatbot. Or a rebuild of old code, such as WordPress to React.", tone: "lilac", example: EXAMPLES.autohuolto },
];

/** An example's information, action and articles, whether it is freelance work or a project from the projects page. */
function read(example: Example, projects: ProjectCardData[]) {
  if ("project" in example) {
    const project = projects.find((p) => p.slug === example.project)!;
    return { info: toCardInfo(project), relatedCount: project.relatedCount, action: example.action, pick: example.pick };
  }
  const { name, helps, image, alt, href, status, action, pick } = example.item;
  return {
    info: { title: name, value: helps, context: example.context, image, imageAlt: alt, live: href, stack: [], badges: status ? [{ label: status, tone: "progress" as const }] : [] },
    relatedCount: 0, action, pick,
  };
}

/** What I can help with: the sticky notes of the 3D desk's wall in a pile, each with an example that opens in the same big window as the projects. */
export default function Help({ projects }: { projects: ProjectCardData[] }) {
  const [open, setOpen] = useState<Example | null>(null);
  const shown = open && read(open, projects);
  return (
    <>
      <Pile
        items={HELP.map(({ icon: Icon, name, text, tone, example }) => ({
          key: name,
          name,
          tone,
          className: "sticker",
          content: (
            <>
              <Icon size={60} strokeWidth={1.3} aria-hidden="true" />
              <h2>{name}</h2>
              <p>{text}</p>
              <button type="button" onClick={() => setOpen(example)}>
                See an example <ArrowRight size={19} aria-hidden="true" /><span className="sr-only">: {name}</span>
              </button>
            </>
          ),
        }))}
      />
      <Modal open={!!shown} onClose={() => setOpen(null)} aria-labelledby={PROJECT_DETAILS_TITLE_ID} className="project-modal">
        {shown && (
          <ProjectDetails
            project={shown.info}
            relatedCount={shown.relatedCount}
            liveLabel="Open the site"
            onClose={() => setOpen(null)}
            // it leads down to the booking: the window is done
            action={<a href={`/services?pick=${shown.pick}#book`} data-pick={shown.pick} className="btn-accent pf-book pd-book" onClick={() => setOpen(null)}>{shown.action}</a>}
          />
        )}
      </Modal>
    </>
  );
}
