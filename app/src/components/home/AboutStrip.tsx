import { ArrowRight, BriefcaseBusiness, GraduationCap, Mail, User } from "lucide-react";

import { Collection, Stack, Text } from "@luarakelly/intrinsic-ui";

import { SITE } from "../../lib/site";

function Block({ icon: Icon, title, children }: { icon: typeof User; title: string; children: React.ReactNode }) {
  return (
    <Stack direction="row" gap="4" wrap="nowrap" className="about-block px-5 py-5 h-full">
      <Icon className="text-accent no-shrink" size={26} strokeWidth={1.5} aria-hidden="true" />
      <Stack gap="2" className="min-w-0">
        <Text as="h2" className="text-md font-semibold">{title}</Text>
        {children}
      </Stack>
    </Stack>
  );
}

/** Last row of the home page: who I am, where I study, where I've worked, how to reach me. */
export function AboutStrip() {
  return (
    <Collection id="contact" minColumnWidth="min(100%, 15rem)" gap="0" className="about-strip border-t" aria-label="About me">
      <Block icon={User} title="About Me">
        <Text className="text-sm text-muted leading-relaxed">
          ICT student at Metropolia UAS, specialising in software engineering. Former lab technician and
          biology teacher: I bring a scientist&apos;s habit of testing every assumption.
        </Text>
        <a href="/about" className="arrow-link text-sm">
          Learn more <ArrowRight size={14} aria-hidden="true" />
        </a>
      </Block>

      <Block icon={GraduationCap} title="Education">
        <Text className="text-sm text-muted leading-relaxed">
          Metropolia UAS
          <br />
          B.Eng. ICT – Software Engineering
          <br />
          2025 – present
        </Text>
      </Block>

      <Block icon={BriefcaseBusiness} title="Experience">
        <Text className="text-sm text-muted leading-relaxed">
          Codemenders Oy
          <br />
          Software Developer Intern
          <br />
          03/2024 – 05/2024
        </Text>
      </Block>

      <Block icon={Mail} title="Let's Connect">
        <Text className="text-sm text-muted leading-relaxed">
          Open to new opportunities, internships and interesting discussions.
        </Text>
        <a href={`mailto:${SITE.email}`} className="btn-outline-accent chip-button text-sm">
          Get in touch <ArrowRight size={14} aria-hidden="true" />
        </a>
      </Block>
    </Collection>
  );
}
