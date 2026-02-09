import React from "react";

import { AFieldLabel } from "../a-field";

import { cn } from "@/lib/utils";

interface ADatePickerWrapperProps {
  id?: string;
  disabled?: boolean;
  children?: React.ReactNode;
  label?: string;
  className?: string;
  required?: boolean;
  classNames?: {
    label?: string;
  };
}

export const ADatePickerWrapper = ({
  id,
  disabled = false,
  children,
  label,
  className,
  classNames,
  required,
}: ADatePickerWrapperProps) => {
  return (
    <div
      aria-disabled={disabled}
      className={cn(
        "relative w-fit group",
        {
          "mt-2.5": !!label,
        },
        className,
      )}
    >
      {label && (
        <AFieldLabel
          htmlFor={id}
          required={required}
          label={label}
          className={cn(
            "transition-colors",
            "[[data-slot=card]_&]:bg-card",
            "group-hover:text-primary",
            "group-focus-within:text-primary",
            "group-has-[[data-state=open]]:text-primary",
            "group-has-[[aria-invalid=true]]:text-destructive",
            "group-has-[[aria-invalid=true]:hover]:text-destructive/90",
            "group-has-[[data-state=open][aria-invalid=true]]:text-destructive",
            "group-has-[:disabled]:text-muted-foreground",
            classNames?.label,
          )}
        />
      )}
      {children}
    </div>
  );
};
