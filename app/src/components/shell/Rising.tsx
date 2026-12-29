import { Fragment, type ReactNode } from "react";

/** A title whose words rise into place from behind its line, one after another (styles/motion.css). `end` stays with the last word. */
export function Rising({ children, end }: { children: string; end?: ReactNode }) {
  const words = children.split(" ");
  return words.map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="rising"><span style={{ "--word": i } as React.CSSProperties}>{word}{i === words.length - 1 && end}</span></span>
    </Fragment>
  ));
}
