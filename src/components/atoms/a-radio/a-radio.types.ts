import type { HTMLAttributes, ReactNode } from "react";

export type ARadioSize = "sm" | "md" | "lg";

/**
 * Props for `ARadio` — the group wrapper.
 *
 * Built on top of Radix UI RadioGroup primitive.
 */
export type ARadioProps = {
  /** Current value of the radio group. */
  value?: string;
  /** Default value of the radio group. */
  defaultValue?: string;
  /** Callback fired when the value changes. */
  onValueChange?: (value: string) => void;
  /** Whether the radio group is disabled. */
  disabled?: boolean;
  /** Layout direction. */
  orientation?: "horizontal" | "vertical";
  /** Additional className. */
  className?: string;
  /** Radio items as children. */
  children: ReactNode;
} & Omit<
  HTMLAttributes<HTMLDivElement>,
  "onChange" | "dir" | "value" | "defaultValue" | "disabled"
>;

/**
 * Props for `ARadioItem` — a single radio option.
 */
export type ARadioItemProps = {
  /** Unique value for this radio option. */
  value: string;
  /** HTML id attribute. */
  id?: string;
  /** Visual size variant. */
  size?: ARadioSize;
  /** Whether this item is disabled. */
  disabled?: boolean;
  /** Additional className for the radio circle. */
  className?: string;
  /** Optional label or custom content rendered next to the radio. */
  children?: ReactNode;
  /** Additional className for the wrapper div. */
  classNames?: {
    wrapper?: string;
    label?: string;
  };
};
