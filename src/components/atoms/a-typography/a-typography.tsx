import React from "react";

import type { TypographyProps } from "./a-typography.types";

import { cn } from "@/lib/utils";

/**
 * H1
 *
 * Large, bold heading intended for primary page titles.
 */
export const H1 = React.forwardRef<HTMLHeadingElement, TypographyProps>(
  ({ children, className }, ref) => {
    return (
      <h1
        ref={ref}
        className={cn(
          "scroll-m-20 text-center text-4xl font-extrabold tracking-tight text-balance",
          className,
        )}
      >
        {children}
      </h1>
    );
  },
);

/**
 * H2
 *
 * Section heading with border and medium emphasis.
 */
export const H2 = React.forwardRef<HTMLHeadingElement, TypographyProps>(
  ({ children, className }, ref) => {
    return (
      <h2
        ref={ref}
        className={cn(
          "scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0",
          className,
        )}
      >
        {children}
      </h2>
    );
  },
);

/**
 * H3
 *
 * Subsection heading with strong weight and medium size.
 */
export const H3 = React.forwardRef<HTMLHeadingElement, TypographyProps>(
  ({ children, className }, ref) => {
    return (
      <h3 ref={ref} className={cn("scroll-m-20 text-2xl font-semibold tracking-tight", className)}>
        {children}
      </h3>
    );
  },
);

/**
 * H4
 *
 * Smaller heading for minor sections or labels.
 */
export const H4 = React.forwardRef<HTMLHeadingElement, TypographyProps>(
  ({ children, className }, ref) => {
    return (
      <h4 ref={ref} className={cn("scroll-m-20 text-xl font-semibold tracking-tight", className)}>
        {children}
      </h4>
    );
  },
);

/**
 * Text
 *
 * Paragraph text component with comfortable line height and spacing.
 */
export const Text = React.forwardRef<HTMLParagraphElement, TypographyProps>(
  ({ children, className }, ref) => {
    return (
      <p ref={ref} className={cn("leading-5", className)}>
        {children}
      </p>
    );
  },
);
