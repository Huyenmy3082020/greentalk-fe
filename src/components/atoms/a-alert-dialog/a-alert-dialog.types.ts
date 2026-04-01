import type { AButtonVariant } from "../a-button";

/**
 * Props for `ADialog`.
 *
 * Represents a confirmation dialog with:
 * - Title and optional description
 * - Optional custom labels for cancel and primary action buttons
 * - Button variant to control the primary action appearance
 * - Controlled open state via `open` and `onOpenChange`
 */
export type AAlertDialogProps = {
  /** Optional trigger element to open the dialog. */
  children?: React.ReactNode;
  /** Dialog title displayed in the header. */
  title?: string | React.ReactNode;
  /** Optional description text shown under the title. */
  description?: string;
  /** Label for the cancel button. Falls back to i18n default when omitted. */
  cancelText?: string;
  /** Label for the primary action button. Falls back to i18n default when omitted. */
  actionText?: string;
  /** Visual variant of the primary action button. */
  variant?: AButtonVariant;
  /** Controlled flag indicating whether the dialog is open. */
  open?: boolean;
  /** Callback fired when the open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Extra props passed to the cancel button element. */
  cancelButtonProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
  /** Extra props passed to the primary action button element. */
  actionButtonProps?: React.ButtonHTMLAttributes<HTMLButtonElement>;
  /** Callback fired when the cancel button is clicked. */
  onCancel?: () => void;
  /** Callback fired when the primary action button is clicked. */
  onAction?: () => void;
  /** Whether the dialog is in a loading state. */
  isLoading?: boolean;
};
