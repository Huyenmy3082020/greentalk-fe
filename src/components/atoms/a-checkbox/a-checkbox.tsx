import React from "react";

import { Caption } from "../a-typography";

import type { ACheckboxProps } from "./a-checkbox.types";

import { Checkbox } from "@/components/ui/checkbox";
import { FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

export const ACheckbox = React.forwardRef<HTMLButtonElement, ACheckboxProps>(
  ({ id, label, description, className, classNames, disabled, ...props }, ref) => {
    return (
      <div
        className={cn(
          "flex items-start ",
          {
            "gap-2": !!label,
          },
          classNames?.wrapper,
        )}
      >
        <Checkbox
          ref={ref}
          id={id}
          disabled={disabled}
          className={cn("cursor-pointer bg-white disabled:bg-input", className)}
          {...props}
        />
        <div className="grid gap-2">
          {label && (
            <FieldLabel
              htmlFor={id}
              className={cn("text-base font-normal leading-5 tracking-tight", classNames?.label)}
            >
              {label}
            </FieldLabel>
          )}
          {description && (
            <Caption className="text-muted-foreground text-sm">{description}</Caption>
          )}
        </div>
      </div>
    );
  },
);

ACheckbox.displayName = "ACheckbox";
