import { Card, List, Stack, Text } from "@luarakelly/intrinsic-ui";

import { Ellipsis } from "lucide-react";

type TerminalCardsProps = {
  title: React.ReactNode;
  contentList?: React.ReactNode[];
};

export function TerminalCards({
  title,
  contentList = [],
}: TerminalCardsProps) {
  return (
    <Card className="rounded-md border"  maxWidth="26rem">
      
      {/* TOP BAR */}
      <Stack
        direction="row"
        align="center"
        justify="space-between"
        className="border-b px-3"
      >
        <Text>
          mursu@lab:~$ {title}
        </Text>

        <Ellipsis size={42} />
      </Stack>

      {/* MAIN CONTENT */}
        <List className="pb-3 px-3">
          {contentList.map((item, index) => (
            <li key={index}>
              {item}
            </li>
          ))}
        </List>


      {/* FOOTER / PROMPT */}
        <Text className="border-t px-3 py-2">
          &gt; _
        </Text>


    </Card>
  );
}