import * as React from "react";

export type ProgressBarProps = React.HTMLAttributes<HTMLDivElement> & {
  /** 0-100 */
  value?: number;
};

export function ProgressBar({ value = 0, className, style, ...props }: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      {...props}
      className={className}
      style={{
        width: "100%",
        height: "0.5rem",
        overflow: "hidden",
        borderRadius: "var(--radius-full)",
        background: "var(--surface-hover)",
        ...style,
      }}
    >
      <div
        style={{
          width: `${clamped}%`,
          height: "100%",
          background: "var(--accent)",
        }}
      />
    </div>
  );
}
