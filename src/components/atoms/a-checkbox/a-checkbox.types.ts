export type ACheckboxProps = {
  /**
   * Id used to associate the checkbox with its label.
   */
  id?: string;
  /**
   * Whether the checkbox is checked.
   */
  defaultChecked?: boolean;
  /**
   * Whether the checkbox is checked.
   */
  checked?: boolean | "indeterminate";
  /**
   * Callback fired when the checked state changes.
   */
  onCheckedChange?: (checked: boolean) => void;
  /**
   * Label text.
   */
  label?: string;
  /**
   * Description text.
   */
  description?: string;
  /**
   * Class name for the checkbox.
   */
  className?: string;
  classNames?: {
    /**
     * Class name for the label.
     */
    label?: string;
    wrapper?: string;
  };
  disabled?: boolean;
} & React.RefAttributes<HTMLButtonElement>;
