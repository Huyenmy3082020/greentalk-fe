import type { switchVariants } from "./a-switch";
import type * as SwitchPrimitive from "@radix-ui/react-switch";
import type { VariantProps } from "class-variance-authority";

export type ASwitchShape = VariantProps<typeof switchVariants>["shape"];
export type ASwitchSize = VariantProps<typeof switchVariants>["size"];
export type ASwitchVariant = VariantProps<typeof switchVariants>["variant"];

/**
 * Props for `ASwitch`.
 *
 * Extends native button element with variant and size support.
 */
export type ASwitchProps = {
  id?: string;
  /** Visual style variant of the switch. */
  variant?: ASwitchVariant;
  /** Shape variant of the switch. */
  shape?: ASwitchShape;
  /** Size variant of the switch. */
  size?: ASwitchSize;
  /** Whether the switch is checked. */
  checked?: boolean;
  /** Callback fired when the checked state changes. */
  onCheckedChange?: (checked: boolean) => void;
  /** Whether the switch is disabled. */
  disabled?: boolean;
  thumbClassName?: string;
} & React.ComponentProps<typeof SwitchPrimitive.Root>;

export type ASwitchButtonItem = {
  label: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

export type ASwitchButtonProps = {
  buttons: [ASwitchButtonItem, ASwitchButtonItem];
  classNames?: {
    wrapper?: string;
    thumbar?: string;
  };
} & ASwitchProps;
