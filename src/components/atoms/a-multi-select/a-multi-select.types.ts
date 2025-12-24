import type React from "react";

export type AMultiSelectOption = {
  label: string;
  value: string;
};

export type AMultiSelectProps = {
  options: AMultiSelectOption[];
  selected: string[];
  onChange: (selected: string[]) => void;
  placeholder?: string;
  className?: string;
  maxDisplayed?: number;
  icon?: React.ReactNode;
};
