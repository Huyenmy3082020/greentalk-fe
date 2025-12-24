export type ACheckboxProps = {
  id?: string;
  defaultChecked?: boolean;
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
  description?: string;
  className?: string;
} & React.RefAttributes<HTMLButtonElement>;
