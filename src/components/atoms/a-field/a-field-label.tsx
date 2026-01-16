import { Asterisk } from "lucide-react";
import React from "react";

import type { AFieldLabelProps } from "./a-field.types";

import { FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

export const AFieldLabel = React.forwardRef<HTMLLabelElement, AFieldLabelProps>(
  ({ label, required, htmlFor, className, ...props }, ref) => {
    const generatedId = React.useId();
    const id = htmlFor ?? generatedId;
    return (
      <FieldLabel
        ref={ref}
        htmlFor={id}
        className={cn(
          "text-secondary-foreground absolute -top-2 left-3 px-1 text-xs bg-background z-10 gap-0",
          className,
        )}
        {...props}
      >
        {required && <Asterisk className="size-2 text-red-500 bg-inherit" />}
        {label}
      </FieldLabel>
    );
  },
);

AFieldLabel.displayName = "AFieldLabel";
