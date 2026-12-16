import * as React from "react";

export type EmptyProps = React.HTMLAttributes<HTMLDivElement>;

export function Empty({ className, style, children, ...props }: EmptyProps) {
  return (
    <div
      {...props}
      className={className}
      style={{
        textAlign: "center",
        color: "var(--foreground-muted)",
        fontFamily: "var(--font-sans)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
