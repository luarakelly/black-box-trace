import * as React from "react";

export type ErrorProps = React.HTMLAttributes<HTMLDivElement>;

export function Error({ className, style, children, ...props }: ErrorProps) {
  return (
    <div
      role="alert"
      {...props}
      className={className}
      style={{
        padding: "var(--space-4)",
        border: "1px solid var(--danger)",
        borderRadius: "var(--radius-md)",
        background: "color-mix(in srgb, var(--danger) 10%, transparent)",
        color: "var(--danger)",
        fontFamily: "var(--font-sans)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
