import type { aButtonVariants } from "./a-button";
import type { VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";

export type AButtonVariant = VariantProps<typeof aButtonVariants>["variant"];
export type AButtonSize = VariantProps<typeof aButtonVariants>["size"];

/**
 * Props for `AButton`.
 *
 * Extends the native button element with:
 * - Loading state and optional loading text
 * - Optional left and right icon slots
 * - Variant and size tokens derived from base button variants
 */
export type AButtonProps = {
  /** Whether the button is currently in a loading state. */
  loading?: boolean;
  /** Optional text to show while loading. Defaults to children if not provided. */
  loadingText?: string;
  /** Icon element displayed before the button label when not loading. */
  iconLeft?: React.ReactNode;
  /** Icon element displayed after the button label when not loading. */
  iconRight?: React.ReactNode;
  /** Visual style variant of the button. */
  variant?: AButtonVariant;
  /** Size variant of the button. */
  size?: AButtonSize;
  asChild?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>;

export type AButtonFilterProps = {
  open?: boolean;
} & AButtonProps;

export type AButtonDeleteRowsProps = {
  /** The number of selected rows. */
  selectedRows?: number;

  /** Whether the button is disabled. */
  disabled?: boolean;

  /** Callback fired when the selected rows are cleared. */
  onClearSelectedRows?: () => void;

  /** Callback fired when the delete button is clicked. */
  onDelete?: () => void;
  /** Optional class name for the button. */
  className?: string;
  classNames?: {
    wrrapper?: string;
  };
};

export type AButtonDeleteRowProps = {
  /** Callback fired when the delete button is clicked. */
  onDelete?: () => void;
} & AButtonProps;

export type AButtonCreateProps = {} & AButtonProps;
