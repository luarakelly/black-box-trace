import { Footer, Text } from "@luarakelly/intrinsic-ui";

export function AppFooter() {
  return (    
      <Footer
        align="center"
        className="py-2 px-4 border-t"
      >
      <Text className="text-muted text-sm">
        © 2026 Mursu Lab
      </Text>

      <Text className="text-muted text-xs">
        Engineering systems. Sharing the process.
      </Text>
    </Footer>
  );
}