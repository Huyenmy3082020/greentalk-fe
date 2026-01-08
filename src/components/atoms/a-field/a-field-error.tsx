import React from "react";

import type { AFieldErrorProps } from "./a-field.types";

import { FieldError } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/**
 * AFieldError
 *
 * Thin wrapper around shadcn's `FieldError` to render validation errors,
 * supporting both custom children and `errors` lists.
 */
export const AFieldError = React.forwardRef<HTMLDivElement, AFieldErrorProps>(
  ({ errors, className, ...props }, ref) => {
    return (
      <FieldError
        ref={ref}
        errors={errors}
        className={cn(
          "justify-start text-red-500 text-xs font-normal leading-4 tracking-wide",
          className,
        )}
        {...props}
      ></FieldError>
    );
  },
);

AFieldError.displayName = "AFieldError";
