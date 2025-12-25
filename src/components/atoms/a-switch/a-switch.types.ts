import type { switchVariants } from "./a-switch";
import type { VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";

export type ASwitchVariant = VariantProps<typeof switchVariants>["variant"];
export type ASwitchSize = VariantProps<typeof switchVariants>["size"];

/**
 * Props for `ASwitch`.
 *
 * Extends native button element with variant and size support.
 */
export type ASwitchProps = {
  /** Visual style variant of the switch. */
  variant?: ASwitchVariant;
  /** Size variant of the switch. */
  size?: ASwitchSize;
  /** Whether the switch is checked. */
  checked?: boolean;
  /** Callback fired when the checked state changes. */
  onCheckedChange?: (checked: boolean) => void;
  /** Whether the switch is disabled. */
  disabled?: boolean;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "checked">;
