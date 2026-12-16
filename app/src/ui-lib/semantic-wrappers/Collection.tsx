import * as React from "react";

import { Grid, type GridProps } from "../primitives/layout/Grid";

export type CollectionProps = GridProps;

/**
 * A grid rendered as a <ul>. Every child is wrapped in an <li> (unless it already is one),
 * so the markup stays a valid list for screen readers.
 */
export function Collection({
  minColumnWidth = "18rem",
  gap = "4",
  className,
  children,
  ...props
}: CollectionProps) {
  const items = React.Children.toArray(children).map((child, index) => {
    if (React.isValidElement(child) && child.type === "li") return child;
    const key = React.isValidElement(child) && child.key != null ? child.key : index;
    return (
      <li key={key} style={{ minWidth: 0, listStyle: "none" }}>
        {child}
      </li>
    );
  });

  return (
    <Grid
      as="ul"
      minColumnWidth={minColumnWidth}
      gap={gap}
      className={className}
      {...props}
    >
      {items}
    </Grid>
  );
}
