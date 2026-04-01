import { ACheckbox } from "@/components/atoms/a-checkbox";

interface Props {
  checked: boolean;
  indeterminate?: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

export const ODevicePointBatchEditHeaderAction = ({
  checked,
  onChange,
  disabled,
  indeterminate,
}: Props) => {
  return (
    <ACheckbox
      checked={checked || (indeterminate && "indeterminate")}
      disabled={disabled}
      onCheckedChange={onChange}
      className="size-5"
    />
  );
};
