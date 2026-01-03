import type React from "react";

export type AMultiSelectOption = {
  label: string;
  value: string;
};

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
};
