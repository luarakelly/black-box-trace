import { Section, Text } from "@luarakelly/intrinsic-ui";

import { CaseCard, CASES } from "./CaseCard";
import { tr } from "../../lib/i18n";

/** The freelance work: three cards in one row, taped to the wall at their corners. */
export function ShowCases() {
  return (
    <Section id="work" className="pf-section" aria-labelledby="pf-work">
      <Text as="h2" id="pf-work" className="section-heading">{tr("Freelance showcase")}</Text>
      <ul className="cards-2 cards-3">
        {CASES.map((item) => (
          <li key={item.name} className="pf-work project-card">
            <span className="tapes" aria-hidden="true"><i /><i /><i /><i /></span>
            <CaseCard item={item} />
          </li>
        ))}
      </ul>
    </Section>
  );
}
