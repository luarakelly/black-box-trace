import { Card, Stack, Text } from "@luarakelly/intrinsic-ui";

export type ContentCardProps = {
  media?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  content?: React.ReactNode;
  footer?: React.ReactNode;
};

export function ContentCard({
  media,
  title,
  description,
  content,
  footer,
}: ContentCardProps) {
  return (
    <Card
      className="p-4 border-b"
      gap="4"
    >
      <Stack
        direction="row"
        align="flex-start"
        gap="4"
        wrap="nowrap"
      >
        {media && (
          <Stack
            align="center"
            justify="center"
            className="rounded-md shrink-0"
            style={{
              minWidth: "4rem",
              height: "4rem",
              background: "var(--surface-hover)",
            }}
          >
            {media}
          </Stack>
        )}

        <Stack gap="2">
          <Text
            as="h2"
            className="text-base font-semibold"
          >
            {title}
          </Text>

          {description && (
            <Text className="text-body text-sm text-muted leading-relaxed">
              {description}
            </Text>
          )}
        </Stack>
      </Stack>

      {content}

      {footer}
    </Card>
  );
}