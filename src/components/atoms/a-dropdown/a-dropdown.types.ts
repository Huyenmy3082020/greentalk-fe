export type ADropdownItem = {
  key?: string;
  label?: string;
  icon?: React.ReactNode;
  shortcut?: string;
  disabled?: boolean;
  onSelect?: () => void;
  loading?: boolean;
  children?: Array<ADropdownItem>;
};

export type ADropdownGroup = {
  key?: string;
  label?: string;
  items: Array<ADropdownItem>;
};

export type ADropdownContentProps = {
  sideOffset?: number;
  align?: "center" | "start" | "end";
  side?: "top" | "right" | "bottom" | "left";
  className?: string;
} & React.RefAttributes<HTMLDivElement>;

export type ADropdownProps = {
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  modal?: boolean;
  asChild?: boolean;
  onOpenChange?: (open: boolean) => void;
  options?: Array<ADropdownItem>;
  groups?: Array<ADropdownGroup>;
  contentProps?: ADropdownContentProps;
} & React.RefAttributes<HTMLButtonElement>;
