export type MCardFilterProps = {
  /**
   * The content to be rendered inside the card filter.
   * @default undefined
   */
  children: React.ReactNode;
  /**
   * Whether the card filter is open.
   * @default false
   */
  open?: boolean;
  /**
   * Callback fired when the open state changes.
   * @param open - The new open state.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Callback fired when the reset button is clicked.
   * @param _unused - No params.
   */
  onReset?: () => void;
  /**
   * Callback fired when the apply button is clicked.
   * @param _unused - No params.
   */
  onApply?: () => void;

  /**
   * Class names for the content and footer.
   */
  classNames?: {
    content?: string;
    footer?: string;
  };
};
