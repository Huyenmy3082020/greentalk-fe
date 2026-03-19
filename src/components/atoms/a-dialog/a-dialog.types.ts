import type { AButtonProps } from "../a-button";

/**
 * Props for `ADialog`.
 *
 * Represents a dialog with custom body content:
 * - Title displayed in the header
 * - Custom body content via children
 * - Optional footer with cancel and confirm buttons
 * - Controlled open state via `open` and `onOpenChange`
 */
export type ADialogProps = {
  /** Dialog title displayed in the header. */
  title?: string;
  /** Custom body content. */
  children?: React.ReactNode;
  /** Controlled flag indicating whether the dialog is open. */
  open?: boolean;
  /** Callback fired when the open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Whether to show the close button in the top-right corner. */
  showCloseButton?: boolean;
  /** Custom class name for the dialog content. */
  className?: string;
  /** Label for the cancel button. Falls back to i18n default when omitted. */
  cancelText?: string;
  /** Label for the confirm button. Falls back to i18n default when omitted. */
  confirmText?: string;
  /** Callback fired when the cancel button is clicked. */
  onCancel?: () => void;
  /** Callback fired when the confirm button is clicked. */
  onConfirm?: () => void;
  /** Whether the dialog is in a loading state. */
  isLoading?: boolean;
  /** Custom footer content. If provided, overrides the default buttons. */
  footer?: React.ReactNode;
  classNames?: {
    trigger?: string;
  };
  trigger?: React.ReactNode;
  description?: string;
  header?: React.ReactNode;
  showCancelButton?: boolean;
  showConfirmButton?: boolean;
  disableOutsideClick?: boolean;
  onInteractOutside?: () => void;
  confirmButtonProps?: AButtonProps;
  cancelButtonProps?: AButtonProps;
};
