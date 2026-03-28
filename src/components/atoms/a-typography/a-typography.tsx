import React from "react";

import type { TypographyProps } from "./a-typography.types";

import { cn } from "@/lib/utils";

/**
 * OverSize
 *
 * Extra large heading for special emphasis (96px).
 */
export const OverSize = React.forwardRef<
  HTMLHeadingElement,
  TypographyProps & React.ComponentProps<"h1">
>(({ children, className, ...props }, ref) => {
  return (
    <h1
      ref={ref}
      className={cn(
        "scroll-m-20 text-[96px] font-bold leading-[112px] tracking-[-1.5px]",
        className,
      )}
      {...props}
    >
      {children}
    </h1>
  );
});

/**
 * H1
 *
 * Large, bold heading intended for primary page titles (64px).
 */
export const H1 = React.forwardRef<
  HTMLHeadingElement,
  TypographyProps & React.ComponentProps<"h1">
>(({ children, className, ...props }, ref) => {
  return (
    <h1
      ref={ref}
      className={cn(
        "scroll-m-20 text-[64px] font-bold leading-[72px] tracking-[-0.5px]",
        className,
      )}
      {...props}
    >
      {children}
    </h1>
  );
});

/**
 * H2
 *
 * Section heading with bold weight (34px).
 */
export const H2 = React.forwardRef<
  HTMLHeadingElement,
  TypographyProps & React.ComponentProps<"h2">
>(({ children, className, ...props }, ref) => {
  return (
    <h2
      ref={ref}
      className={cn("scroll-m-20 text-[34px] font-bold leading-[36px]", className)}
      {...props}
    >
      {children}
    </h2>
  );
});

/**
 * H3
 *
 * Subsection heading with bold weight (30px).
 */
export const H3 = React.forwardRef<
  HTMLHeadingElement,
  TypographyProps & React.ComponentProps<"h3">
>(({ children, className, ...props }, ref) => {
  return (
    <h3
      ref={ref}
      className={cn(
        "scroll-m-20 text-[30px] font-bold leading-[34px] tracking-[0.015em]",
        className,
      )}
      {...props}
    >
      {children}
    </h3>
  );
});

/**
 * H4
 *
 * Smaller heading for minor sections (28px).
 */
export const H4 = React.forwardRef<
  HTMLHeadingElement,
  TypographyProps & React.ComponentProps<"h4">
>(({ children, className, ...props }, ref) => {
  return (
    <h4
      ref={ref}
      className={cn(
        "scroll-m-20 text-[28px] font-bold leading-[32px] tracking-[0.015em]",
        className,
      )}
      {...props}
    >
      {children}
    </h4>
  );
});

/**
 * H5
 *
 * Small heading for subsections (24px).
 */
export const H5 = React.forwardRef<
  HTMLHeadingElement,
  TypographyProps & React.ComponentProps<"h5">
>(({ children, className, ...props }, ref) => {
  return (
    <h5
      ref={ref}
      className={cn("scroll-m-20 text-2xl font-bold leading-7 tracking-[0.0075em]", className)}
      {...props}
    >
      {children}
    </h5>
  );
});

/**
 * H6
 *
 * Smallest heading for minor labels (20px).
 */
export const H6 = React.forwardRef<
  HTMLHeadingElement,
  TypographyProps & React.ComponentProps<"h6">
>(({ children, className, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn("scroll-m-20 text-xl font-medium leading-6 tracking-[0.0075em]", className)}
      {...props}
    >
      {children}
    </p>
  );
});

/**
 * Subtitle1
 *
 * Medium weight subtitle text (16px).
 */
export const Subtitle1 = React.forwardRef<
  HTMLParagraphElement,
  TypographyProps & React.ComponentProps<"p">
>(({ children, className, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn("text-base font-medium leading-6 tracking-[0.009375em]", className)}
      {...props}
    >
      {children}
    </p>
  );
});

/**
 * Subtitle2
 *
 * Medium weight smaller subtitle text (14px).
 */
export const Subtitle2 = React.forwardRef<
  HTMLParagraphElement,
  TypographyProps & React.ComponentProps<"p">
>(({ children, className, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn("text-sm font-medium leading-6 tracking-[0.00714em]", className)}
      {...props}
    >
      {children}
    </p>
  );
});

/**
 * Content1
 *
 * Regular content text with compact line height (16px).
 */
export const Content1 = React.forwardRef<
  HTMLParagraphElement,
  TypographyProps & React.ComponentProps<"p">
>(({ children, className, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn("text-base font-normal leading-5 tracking-[0.009375em]", className)}
      {...props}
    >
      {children}
    </p>
  );
});

/**
 * Content2
 *
 * Regular content text with compact line height (16px).
 */
export const Content2 = React.forwardRef<
  HTMLParagraphElement,
  TypographyProps & React.ComponentProps<"p">
>(({ children, className, ...props }, ref) => {
  return (
    <p ref={ref} className={cn("text-[14px] font-medium  leading-4.5 ", className)} {...props}>
      {children}
    </p>
  );
});

/**
 * Body1
 *
 * Regular body text with comfortable line height (16px).
 */
export const Body1 = React.forwardRef<
  HTMLParagraphElement,
  TypographyProps & React.ComponentProps<"p">
>(({ children, className, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn("text-base font-normal leading-6 tracking-[0.03125em]", className)}
      {...props}
    >
      {children}
    </p>
  );
});

/**
 * Body2
 *
 * Smaller body text (14px).
 */
export const Body2 = React.forwardRef<
  HTMLParagraphElement,
  TypographyProps & React.ComponentProps<"p">
>(({ children, className, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn("text-sm font-normal leading-5 tracking-[0.017857em]", className)}
      {...props}
    >
      {children}
    </p>
  );
});

/**
 * ButtonText
 *
 * Text style for buttons with uppercase tracking (14px).
 */
export const ButtonText = React.forwardRef<
  HTMLSpanElement,
  TypographyProps & React.ComponentProps<"span">
>(({ children, className }, ref) => {
  return (
    <span
      ref={ref}
      className={cn("text-sm font-medium leading-5 tracking-[0.089286em]", className)}
    >
      {children}
    </span>
  );
});

/**
 * Caption
 *
 * Small caption text for labels and hints (12px).
 */
export const Caption = React.forwardRef<
  HTMLParagraphElement,
  TypographyProps & React.ComponentProps<"p">
>(({ children, className }, ref) => {
  return (
    <p ref={ref} className={cn("text-xs font-normal leading-4 tracking-[0.033333em]", className)}>
      {children}
    </p>
  );
});

/**
 * Overline
 *
 * Tiny overline text for category labels (10px).
 */
export const Overline = React.forwardRef<
  HTMLParagraphElement,
  TypographyProps & React.ComponentProps<"p">
>(({ children, className, ...props }, ref) => {
  return (
    <p
      ref={ref}
      className={cn("text-[10px] font-normal leading-4 tracking-[0.05em]", className)}
      {...props}
    >
      {children}
    </p>
  );
});

/**
 * Text (deprecated - use Body1, Body2, or Content1 instead)
 *
 * Generic paragraph text component. Consider using specific variants instead.
 * @deprecated Use Body1, Body2, or Content1 for better consistency with design system.
 */
export const Text = React.forwardRef<
  HTMLParagraphElement,
  TypographyProps & React.ComponentProps<"p">
>(({ children, className }, ref) => {
  return (
    <p ref={ref} className={cn("leading-5", className)}>
      {children}
    </p>
  );
});
