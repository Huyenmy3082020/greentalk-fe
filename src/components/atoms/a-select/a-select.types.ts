import type { selectVariants } from "./a-select";
import type { VariantProps } from "class-variance-authority";

/**
 * Option item used by `ASelect`.
 */
export type ASelectOption = {
  /** Unique value submitted when the option is selected. */
  value: string;
  /** Human-readable label displayed in the option list. */
  label: string;
  /** Whether this option should be hidden from the list. */
  hidden?: boolean;
  /** Whether this option is disabled and cannot be selected. */
  disabled?: boolean;
  /** Optional leading icon rendered before label (e.g. Lucide icon) */
  icon?: React.ReactNode;
};

/**
 * Group of options displayed under an optional group label.
 */
export type ASelectGroupOption = {
  /** Optional label displayed above the group of options. */
  label?: string;
  /** Options contained within this group. */
  options: Array<ASelectOption>;
};

export type ASelectSize = VariantProps<typeof selectVariants>["size"];
export type ASelectVariant = VariantProps<typeof selectVariants>["variant"];

/**
 * Props for `ASelect`.
 *
 * Supports flat and grouped options, optional label, and
 * controlled/uncontrolled value handling.
 */
export type ASelectProps = {
  /** Id used to associate the select trigger with its label. */
  id?: string;
  /** Optional floating label above the select trigger. */
  label?: string;
  /** Flat list of options to render. */
  options?: Array<ASelectOption>;
  /** List of grouped options to render. */
  groups?: Array<ASelectGroupOption>;
  /** Additional class applied to the select trigger. */
  className?: string;
  /** Placeholder text shown when no value is selected. */
  placeholder?: string;
  /** Custom text to display when there are no options. */
  emptyText?: string;
  /** Size variant of the select trigger. */
  size?: ASelectSize;
  /** Marks the field as required and shows a visual marker. */
  required?: boolean;
  /** Whether the select is disabled. */
  disabled?: boolean;
  /** Controlled value of the select. */
  value?: string;
  /** Initial value for uncontrolled mode. */
  defaultValue?: string;
  /** Called when the selected value changes. */
  onChange?: (value: string) => void;
  /** Visual style variant of the select. */
  variant?: ASelectVariant;
  classNames?: {
    label?: string;
    wrapper?: string;
  };
} & React.RefAttributes<HTMLButtonElement>;

/**
 * Props for the internal `ASelectMenu` component.
 */
export type ASelectMenuProps = {
  /** Options to render inside the menu section. */
  options: Array<ASelectOption>;
};

/**
 * Props for the internal `ASelectEmpty` component.
 */
export type ASelectEmptyProps = {
  /** Custom empty message; falls back to a translated default. */
  emptyText?: string;
} & React.ComponentProps<"div">;
