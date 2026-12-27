import { useState, type CSSProperties } from "react";

import { Modal } from "@luarakelly/intrinsic-ui";

import { AppWindow, ArrowRight, Factory, Layers, Plug, X } from "lucide-react";

import { CASES, HELP } from "../../lib/services";
import { HeroStack } from "../shell/hero-stack/HeroStack";
import { CaseCard } from "./CaseCard";

const ICONS = { window: AppWindow, layers: Layers, factory: Factory, plug: Plug };
/** the sticky notes' colours */
const NOTE: Record<string, string> = { orange: "#f2b98a", green: "#cfe0ae", blue: "#b6d4e3", purple: "#d6b8e2" };

/**
 * The top of the services page: the question, and a pile of sticky notes, one for each kind of work, with their list.
 * "See an example" opens one of my cases on its card, in a modal.
 */
export function ServicesTop() {
  const [open, setOpen] = useState<string | null>(null);
  const item = open ? CASES[open] : null;
  const close = () => setOpen(null);

  return (
    <>
      <HeroStack
        variant="note"
        className="sv-top"
        label="What I can help with"
        legend
        items={HELP.map((h) => ({ id: h.icon, label: h.name, swatch: NOTE[h.tone] }))}
        intro={
          <h1 id="sv-title" className="ph-title">
            What can I help you with<span className="ph-dot">?</span>
          </h1>
        }
        renderCard={(i) => {
          const { icon, name, text, tone, example } = HELP[i];
          const Icon = ICONS[icon];
          return (
            <div className="hs-note" data-long={text.length > 90 || undefined} style={{ "--note": NOTE[tone] } as CSSProperties}>
              <Icon aria-hidden="true" />
              <h2>{name}</h2>
              <p>{text}</p>
              <button type="button" className="hs-link" onClick={() => setOpen(example)} aria-haspopup="dialog">
                See an example <ArrowRight size={16} aria-hidden="true" />
                <span className="sr-only">: {name}</span>
              </button>
            </div>
          );
        }}
      />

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
    </>
  );
}
