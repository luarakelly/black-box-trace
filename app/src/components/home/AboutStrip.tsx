import { ArrowRight, Mail, User } from "lucide-react";

import { Collection, Stack, Text } from "@luarakelly/intrinsic-ui";

import { SITE } from "../../lib/site";

function Block({ icon: Icon, title, children }: { icon: typeof User; title: string; children: React.ReactNode }) {
  return (
    <Stack direction="row" gap="5" className="about-block p-6 h-full">
      <Icon className="text-accent no-shrink" size={34} strokeWidth={1.5} aria-hidden="true" />
      <Stack gap="3" className="min-w-0" style={{ flex: "1 1 15rem" }}>
        <Text as="h2" className="text-xl font-semibold font-mono">{title}</Text>
        {children}
      </Stack>
    </Stack>
  );
}

/** Last row of the home page: who I am and how to reach me. */
export function AboutStrip() {
  return (
    <Collection id="contact" minColumnWidth="min(100%, 22rem)" gap="5" className="about-strip py-7" aria-label="About me">
      <Block icon={User} title="About Me">
        <Text className="text-sm text-muted leading-relaxed">
          ICT student at Metropolia UAS, specialising in software engineering. Former laboratory technician
          and biology teacher. I bring a scientist&apos;s habit of testing every assumption.
        </Text>
        <a href="/about" className="arrow-link">
          Learn more <ArrowRight size={16} aria-hidden="true" />
        </a>
      </Block>

      <Block icon={Mail} title="Let's Connect">
        <Text className="text-sm text-muted leading-relaxed">
          Open to new opportunities, internships and interesting technical discussions.
        </Text>
        <a href={`mailto:${SITE.email}`} className="btn-outline-accent chip-button">
          Get in touch <ArrowRight size={16} aria-hidden="true" />
        </a>
      </Block>
    </Collection>
  );
}
