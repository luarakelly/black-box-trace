import * as React from "react";

export type SuccessProps = React.HTMLAttributes<HTMLDivElement>;

export function Success({ className, style, children, ...props }: SuccessProps) {
  return (
    <div
      role="status"
      {...props}
      className={className}
      style={{
        padding: "var(--space-4)",
        border: "1px solid var(--accent)",
        borderRadius: "var(--radius-md)",
        background: "color-mix(in srgb, var(--accent) 10%, transparent)",
        color: "var(--accent)",
        fontFamily: "var(--font-sans)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
