import type { toggleVariants } from "./a-toggle";
import type { VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";

export type AToggleVariant = VariantProps<typeof toggleVariants>["variant"];
export type AToggleSize = VariantProps<typeof toggleVariants>["size"];

/**
 * Props for `AToggle`.
 *
 * Extends native button element with variant and size support.
 */
export type AToggleProps = {
  /** Visual style variant of the toggle. */
  variant?: AToggleVariant;
  /** Size variant of the toggle. */
  size?: AToggleSize;
  /** Whether the toggle is pressed. */
  pressed?: boolean;
  /** Callback fired when the pressed state changes. */
  onPressedChange?: (pressed: boolean) => void;
  /** Whether the toggle is disabled. */
  disabled?: boolean;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "aria-pressed">;
