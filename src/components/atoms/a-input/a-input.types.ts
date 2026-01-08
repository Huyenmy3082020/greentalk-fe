import type { inputVariants } from "./a-input";
import type { VariantProps } from "class-variance-authority";

export type AInputVariant = VariantProps<typeof inputVariants>["variant"];

/**
 * Props for `AInput`.
 *
 * Extends the native input element with:
 * - Optional floating label and required indicator
 * - Wrapper classname customization
 * - Size variants derived from `inputVariants`
 */
export type AInputProps = {
  /** Id used to associate the input with its label. */
  id?: string;
  /** Optional label rendered above the input as a floating label. */
  label?: string;
  /** Custom class names for internal layout elements. */
  classnames?: {
    /** Class applied to the outer wrapper element. */
    wrapper?: string;
    label?: string;
  };
  /** Marks the field as required and shows a visual marker next to the label. */
  required?: boolean;
} & React.InputHTMLAttributes<HTMLInputElement> & {
    /** Size variant of the input. */
    variant?: AInputVariant;
  };
