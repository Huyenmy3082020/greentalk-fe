import type React from "react";

/**
 * Shared props for typography components.
 */
export type TypographyProps = {
  /** Text or inline elements to be rendered. */
  children?: React.ReactNode;
  /** Additional classes appended to the default typography styles. */
  className?: string;
};
