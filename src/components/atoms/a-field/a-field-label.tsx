import React from "react";

import type { AFieldLabelProps } from "./a-field.types";

import { FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

export const AFieldLabel = React.forwardRef<HTMLLabelElement, AFieldLabelProps>(
  ({ label, required, htmlFor, ...props }, ref) => {
    return (
      <FieldLabel
        {...props}
        ref={ref}
        htmlFor={htmlFor}
        className={cn("absolute -top-2 left-3 bg-background px-1 text-xs z-10 gap-0")}
      >
        {required && <span className="text-red-500">*</span>}
        {label}
      </FieldLabel>
    );
  },
);
