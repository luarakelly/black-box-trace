import { useEffect, useRef, useState } from "react";

import { Button } from "@luarakelly/intrinsic-ui";

import { ArrowRight, Menu, X } from "lucide-react";

import { CvButton } from "./HeaderControls";

type Props = {
  navLinks: { href: string; label: string }[];
  isActive: (href: string) => boolean;
};

/**
 * The menu on phones and tablets: the header itself opens downwards over its whole width and shows the links. It hangs under the bar (.menu-sheet), so the page behind
 * keeps its place. It closes with the button, Escape, a press outside it, or when the focus goes on into the page.
 */
export function MobileMenu({ navLinks, isActive }: Props) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => { if (!(e.target as Element).closest(".site-header")) setOpen(false); };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button ref={button} type="button" className="menu-button md:hide" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
        {open ? <X size={26} aria-hidden="true" /> : <Menu size={26} aria-hidden="true" />}
      </button>
      <div id="menu" className="menu-sheet" data-open={open || undefined} inert={!open}>
        <div>
          <nav aria-label="Menu">
            {navLinks.map(({ href, label }) => (
              <Button key={href} as="a" href={href} aria-current={isActive(href) ? "page" : undefined} className="menu-link" onClick={() => setOpen(false)}>
                {label} <ArrowRight size={20} aria-hidden="true" />
              </Button>
            ))}
          </nav>
          <div><CvButton variant="mobile" /></div>
        </div>
      </div>
    </>
  );
}
