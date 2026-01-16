import type { textareaVariants } from "./a-textarea";
import type { VariantProps } from "class-variance-authority";

export type ATextareaVariant = VariantProps<typeof textareaVariants>["variant"];
/**
 * Backwards-compatible alias.
 * Prefer using `variant` (matches `AInput` sizing convention).
 */
export type ATextareaSize = ATextareaVariant;

/**
 * Props for `ATextarea`.
 *
 * Extends the native textarea element with:
 * - Optional floating label and required indicator
 * - Wrapper classname customization
 * - Size variants derived from `textareaVariants`
 */
export type ATextareaProps = {
  /** Id used to associate the textarea with its label. */
  id?: string;
  /** Optional label rendered above the textarea. */
  label?: string;
  /** Custom class names for internal layout elements. */
  classNames?: {
    /** Class applied to the outer wrapper element. */
    wrapper?: string;
    label?: string;
  };
  /** Marks the field as required and shows a visual marker next to the label. */
  required?: boolean;
  /** Visual style variant of the textarea. */
  variant?: ATextareaVariant;
} & React.TextareaHTMLAttributes<HTMLTextAreaElement>;
