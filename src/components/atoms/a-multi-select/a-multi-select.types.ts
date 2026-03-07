import type { multiSelectVariants } from "./a-multi-select";
import type { VariantProps } from "class-variance-authority";
import type React from "react";

export type AMultiSelectOption = {
  label: string;
  value: string;
};

export type MMultiSelectSize = VariantProps<typeof multiSelectVariants>["size"];

export type AMultiSelectProps = {
  id?: string;
  options: AMultiSelectOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
  label?: string;
  required?: boolean;
  className?: string;
  maxDisplayed?: number;
  icon?: React.ReactNode;
  /** Size variant of the multi select trigger. */
  size?: MMultiSelectSize;
  showSearch?: boolean;
  /** When true, shows a clear button to deselect all items. */
  clearable?: boolean;
  classNames?: {
    label?: string;
    wrapper?: string;
  };
};
