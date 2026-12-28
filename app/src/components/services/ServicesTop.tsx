import { useState } from "react";

import { Modal } from "@luarakelly/intrinsic-ui";

import { AppWindow, ArrowRight, Factory, Layers, Plug, X } from "lucide-react";

import { CASES, HELP } from "../../lib/services";
import { CaseCard } from "./CaseCard";

const ICONS = { window: AppWindow, layers: Layers, factory: Factory, plug: Plug };

/**
 * The top of the services page: the question, my laptop on a shelf, and a sticky note for each kind of work.
 * "See an example" opens one of my cases on its card, in a modal.
 */
export function ServicesTop() {
  const [open, setOpen] = useState<string | null>(null);
  const item = open ? CASES[open] : null;
  const close = () => setOpen(null);

  return (
    <header className="sv-top" aria-labelledby="sv-title">
      <div className="sv-head">
        <h1 id="sv-title" className="page-title">
          What can I help you with<span className="text-accent">?</span>
        </h1>
        <div className="sv-scene" aria-hidden="true">
          <img src="/desk/items/laptop.webp" alt="" width={1311} height={743} />
          <span className="shelf" />
        </div>
      </div>

      <ul className="pf-notes sv-notes">
        {HELP.map(({ icon, name, text, tone, example }) => {
          const Icon = ICONS[icon];
          return (
            <li key={name} className="pf-note" data-tone={tone}>
              <Icon size={26} strokeWidth={1.6} aria-hidden="true" />
              <b>{name}</b>
              <span>{text}</span>
              <button type="button" className="sv-example" onClick={() => setOpen(example)} aria-haspopup="dialog">
                See an example <ArrowRight size={14} aria-hidden="true" />
                <span className="sr-only">: {name}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <Modal open={!!item} onClose={close} aria-labelledby="case-title" className="case-modal">
        {item && (
          <div className="case-modal-in">
            <button type="button" className="case-close" onClick={close} aria-label="Close">
              <X size={18} aria-hidden="true" />
            </button>
            {/* the button takes you to the prices, under the modal */}
            <CaseCard item={item} as="article" titleId="case-title" ctaHref="#prices" onCta={close} />
          </div>
        )}
      </Modal>
    </header>
  );
}
