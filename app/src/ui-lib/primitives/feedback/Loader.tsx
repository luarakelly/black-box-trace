import * as React from "react";

export type LoaderProps = React.HTMLAttributes<HTMLDivElement> & {
  size?: string;
};

export function Loader({ size = "16px", className, style, ...props }: LoaderProps) {
  return (
    <div
      role="status"
      aria-label="Loading"
      {...props}
      className={className}
      style={{
        width: size,
        height: size,
        border: "2px solid var(--border)",
        borderTopColor: "var(--foreground)",
        borderRadius: "999px",
        animation: "ui-spin var(--duration-slow, 600ms) linear infinite",
        ...style,
      }}
    />
  );
}
