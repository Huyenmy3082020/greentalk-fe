import React from "react";

import type { AFieldProps } from "./a-field.types";

import { Field } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/**
 * AField
 *
 * Thin wrapper around shadcn's `Field` that provides a consistent atom surface
 * for form layouts across the app.
 */
export const AField = React.forwardRef<HTMLDivElement, AFieldProps>(
  ({ orientation = "vertical", className, ...props }, ref) => {
    return (
      <Field ref={ref} orientation={orientation} className={cn("gap-1", className)} {...props} />
    );
  },
);

AField.displayName = "AField";
