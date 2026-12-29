import type { ReactNode } from "react";
import { Rising } from "./Rising";

/**
 * Top of the services, the projects and the journal: the page's title at the left and its main things in a
 * pile at the right (Pile), on the green wall like the home page's hero.
 */
export function ListHero({ title, mark = ".", children }: { title: string; mark?: string; children: ReactNode }) {
  return (
    <div className="list-hero pile-hero">
      <span className="light-pool" aria-hidden="true" />
      <div className="page-shell">
        <h1 className="page-title"><Rising end={<span className="text-accent">{mark}</span>}>{title}</Rising></h1>
        {children}
      </div>
    </div>
  );
}
