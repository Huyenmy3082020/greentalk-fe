import type { selectVariants } from "./a-select";
import type { VariantProps } from "class-variance-authority";

/**
 * Option item used by `ASelect`.
 */
export type ASelectOption<TExtra = unknown> = {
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
} & TExtra;

export type ASelectSize = VariantProps<typeof selectVariants>["size"];
export type ASelectVariant = VariantProps<typeof selectVariants>["variant"];

/**
 * Props for `ASelect`.
 *
 * Supports flat and grouped options, optional label, and
 * controlled/uncontrolled value handling.
 */
export type ASelectProps<T extends object> = {
  /** Name used to associate the select with its label. */
  name?: string;
  /** Id used to associate the select trigger with its label. */
  id?: string;
  /** Optional floating label above the select trigger. */
  label?: string;
  /** Flat list of options to render. */
  options?: Array<ASelectOption<T>>;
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
  value?: string | number | undefined | null;
  /** Initial value for uncontrolled mode. */
  defaultValue?: string | number | undefined | null;
  /** Called when the selected value changes. */
  onChange?: (value: string, option?: ASelectOption<T>) => void;
  /** Visual style variant of the select. */
  variant?: ASelectVariant;
  classNames?: {
    label?: string;
    wrapper?: string;
    item?: string;
  };
  autoFillValue?: boolean;
  clearable?: boolean;
  onClear?: () => void;
} & React.RefAttributes<HTMLButtonElement>;

/**
 * Props for the internal `ASelectMenu` component.
 */
export type ASelectMenuProps = {
  /** Options to render inside the menu section. */
  options: Array<ASelectOption>;
  /** Custom class name for the menu container. */
  className?: string;

  /** Custom render function for each option. */
  renderItem?: (option: ASelectOption) => React.ReactNode;
};

/**
 * Props for the internal `ASelectEmpty` component.
 */
export type ASelectEmptyProps = {
  /** Custom empty message; falls back to a translated default. */
  emptyText?: string;
} & React.ComponentProps<"div">;
