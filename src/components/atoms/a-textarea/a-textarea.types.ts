import type { textareaVariants } from "./a-textarea";
import type { VariantProps } from "class-variance-authority";
import type { TextareaHTMLAttributes } from "react";

export type ATextareaVariant = VariantProps<typeof textareaVariants>["variant"];
export type ATextareaSize = VariantProps<typeof textareaVariants>["size"];

/**
 * Props for `ATextarea`.
 *
 * Extends the native textarea element with variant and size support.
 */
export type ATextareaProps = {
  /** Visual style variant of the textarea. */
  variant?: ATextareaVariant;
  /** Size variant of the textarea. */
  size?: ATextareaSize;
} & TextareaHTMLAttributes<HTMLTextAreaElement>;
