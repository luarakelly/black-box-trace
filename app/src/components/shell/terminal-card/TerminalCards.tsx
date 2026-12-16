import { Card, List, Stack, Text } from "@luarakelly/intrinsic-ui";

type TerminalCardsProps = {
  title: React.ReactNode;
  contentList?: React.ReactNode[];
};

/** The terminal window shown in every page header, each page with its own command and data. */
export function TerminalCards({
  title,
  contentList = [],
}: TerminalCardsProps) {
  return (
    <Card className="terminal-card rounded-lg" maxWidth="26rem">
      {/* TOP BAR: prompt and window dots */}
      <Stack
        direction="row"
        align="center"
        justify="space-between"
        wrap="nowrap"
        className="border-b px-4 py-3 gap-3"
      >
        <Text className="font-mono text-sm">
          <span className="text-accent">mursu@lab</span>:~$ {title}
        </Text>

        <span className="window-dots" aria-hidden="true">
          <span /><span /><span />
        </span>
      </Stack>

      {/* MAIN CONTENT */}
      <List className="terminal-body py-3 px-4">
        {contentList.map((item, index) => (
          <li key={index}>
            {item}
          </li>
        ))}
      </List>

      {/* FOOTER / PROMPT */}
      <Text className="font-mono px-4 pb-3">
        <span className="text-accent">&gt;</span> <span className="caret">_</span>
      </Text>
    </Card>
  );
}
