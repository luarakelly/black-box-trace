import * as React from "react";

export type ToastProps = React.HTMLAttributes<HTMLDivElement>;

export function Toast({ className, style, children, ...props }: ToastProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      {...props}
      className={className}
      style={{
        padding: "var(--space-4)",
        borderRadius: "var(--radius-md)",
        background: "var(--surface-solid)",
        color: "var(--foreground)",
        boxShadow: "var(--shadow-card)",
        fontFamily: "var(--font-sans)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
