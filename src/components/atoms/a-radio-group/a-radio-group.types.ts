import type { radioGroupItemVariants, radioGroupVariants } from "./a-radio-group";
import type { VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";

export type ARadioGroupVariant = VariantProps<typeof radioGroupVariants>["variant"];
export type ARadioGroupSize = VariantProps<typeof radioGroupItemVariants>["size"];

export type ARadioItem = {
  id: string;
  label?: string;
  value: string;
  disabled?: boolean;
  renderItem?: () => React.ReactNode;
  className?: string;
};
/**
 * Props for `ARadioGroup`.
 *
 * Extends native div element with variant support.
 */
export type ARadioGroupProps = {
  /** Name used to associate the radio group with its label. */
  name?: string;
  /** Visual style size of the radio group. */
  size?: ARadioGroupSize;
  /** Visual style variant of the radio group. */
  variant?: ARadioGroupVariant;
  /** Current value of the radio group. */
  value?: string;
  /** Callback fired when the value changes. */
  onValueChange?: (value: string) => void;
  /** Default value of the radio group. */
  defaultValue?: string;
  /** Whether the radio group is disabled. */
  disabled?: boolean;
  /** Additional className. */
  className?: string;
  /** Item list in radio group */
  items?: ARadioItem[];
  classNames?: {
    item?: string;
    itemLabel?: string;
  };
} & Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange" | "dir" | "value" | "defaultValue" | "disabled"
>;
