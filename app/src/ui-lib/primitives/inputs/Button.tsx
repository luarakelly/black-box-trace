import * as React from "react";

import type { Scale } from "../../types/cssTokens";
import { space } from "../../utils/cssTokensResolver";

type ButtonElement = "button" | "a";

type BaseProps = {
  as?: ButtonElement;

  gap?: Scale;

  fullWidth?: boolean;

  children?: React.ReactNode;

  className?: string;
  style?: React.CSSProperties;
};

type ButtonAsButton = BaseProps &
  Omit<
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    keyof BaseProps
  > & {
    as?: "button";
  };

type ButtonAsAnchor = BaseProps &
  Omit<
    React.AnchorHTMLAttributes<HTMLAnchorElement>,
    keyof BaseProps
  > & {
    as: "a";
  };

export type ButtonProps =
  | ButtonAsButton
  | ButtonAsAnchor;

export function Button(props: ButtonProps) {
  const {
    gap = "2",

    fullWidth = false,

    className,
    style,

    children,
  } = props;

  const mergedStyle: React.CSSProperties = {
    alignItems: "center",

    gap: space(gap),

    width: fullWidth
      ? "100%"
      : undefined,

    minHeight: "var(--size-touch)",

    whiteSpace: "nowrap",

    cursor: "pointer",

    textDecoration: "none",

    boxSizing: "border-box",

    ...style,
  };

  // Strip the component's own props so they never reach the DOM as unknown attributes.
  if (props.as === "a") {
    const {
      as: _as,
      gap: _gap,
      fullWidth: _fullWidth,
      className: _className,
      style: _style,
      children: _children,
      ...anchorProps
    } = props;

    return (
      <a
        {...anchorProps}
        className={`show-inline-flex ${className ?? ""}`}
        style={mergedStyle}
      >
        {children}
      </a>
    );
  }

  const {
    as: _as,
    gap: _gap,
    fullWidth: _fullWidth,
    className: _className,
    style: _style,
    children: _children,
    type,
    ...buttonProps
  } = props;

  return (
    <button
      {...buttonProps}
      type={type ?? "button"}
      className={`show-inline-flex ${className ?? ""}`}
      style={mergedStyle}
    >
      {children}
    </button>
  );
}