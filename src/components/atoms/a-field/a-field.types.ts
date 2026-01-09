export type AFieldLabelProps = {
  htmlFor?: string;
  required?: boolean;
  label?: string;
  className?: string;
};

export type AFieldOrientation = "vertical" | "horizontal" | "responsive";

/**
 * Props for `AField`.
 *
 * Extends the native div element with:
 * - Orientation options matching shadcn `Field` variants
 */
export type AFieldProps = React.ComponentProps<"div"> & {
  /** Layout orientation of the field. */
  orientation?: AFieldOrientation;
};

/**
 * Props for `AFieldError`.
 *
 * Extends the native div element with:
 * - Optional error list matching shadcn `FieldError` expectations
 */
export type AFieldErrorProps = React.ComponentProps<"div"> & {
  errors?: Array<{ message?: string } | undefined>;
};
