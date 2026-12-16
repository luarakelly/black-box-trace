import { FileText } from "lucide-react";

import { Card, Stack, Text } from "@luarakelly/intrinsic-ui";

import { PagesHeader } from "../shell/page-header/PagesHeader";
import { TerminalCards } from "../shell/terminal-card/TerminalCards";


type Stats = { articleCount: number; tagCount: number };

export function TerminalCard({ articleCount, tagCount }: Stats) {
  return (
    <TerminalCards
      title={<Text as="span">blog_status</Text>}
      contentList={[
        // INTRO BLOCK
        <Stack key="intro" >
          <Text><span className="text-accent">&gt;</span> writing in public</Text>
          <Text><span className="text-accent">&gt;</span> documenting the process</Text>
          <Text><span className="text-accent">&gt;</span> sharing learnings and failures</Text>
        </Stack>,
        <Stack key="summary" minWidth="3" className="pt-4">
          <Text>Summary:</Text>

        <Card key="stats-1">
          <Stack
            direction="row"
            align="center"
            justify="space-between"
            className="px-2"
          >
            <Stack direction="row" align="center" gap="2">
              <FileText size={16} />
              <Text>Articles Written</Text>
            </Stack>

            <Text>{articleCount}</Text>
          </Stack>
        </Card>

        <Card key="stats-2">
          <Stack
            direction="row"
            align="center"
            justify="space-between"
            className="px-2"
          >
            <Stack direction="row" align="center" gap="2">
              <FileText size={16} />
              <Text>Topics</Text>
            </Stack>

            <Text>{tagCount}</Text>
          </Stack>
        </Card>
        </Stack>,
      ]}
    />
  );
}

export function BlogHeader({ articleCount, tagCount }: Stats) {
  return (
    <PagesHeader
      title={
        <Text className="font-mono text-sm text-accent">
          /blog
        </Text>
      }
      subtitle={
        <Text as="h1" className="text-4xl">
          Engineering notes
          <br />
          from the <span className="text-accent">lab.</span>
        </Text>
      }
      description={
        <Text className="text-base text-muted max-w-sm">
          Thoughts on building systems, full-stack architecture,
          tools and everything I am learning along the way.
        </Text>
      }
      media={<TerminalCard articleCount={articleCount} tagCount={tagCount} />}
    />
  );
}