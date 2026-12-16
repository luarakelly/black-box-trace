import { Grid, type GridProps } from "../primitives/layout/Grid";

export type SectionProps = GridProps;

export function Section({
  className,
  ...props
}: SectionProps) {
  return (
    <Grid
      as="section"
      fullWidth
      className={className}
      {...props}
    />
  );
}