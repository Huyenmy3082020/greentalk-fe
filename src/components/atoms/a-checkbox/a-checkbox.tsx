import React from "react";

import { Text } from "../a-typography";

import type { ACheckboxProps } from "./a-checkbox.types";

import { Checkbox } from "@/components/ui/checkbox";
import { FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

export const ACheckbox = React.forwardRef<HTMLButtonElement, ACheckboxProps>(
  ({ id, label, description, className, ...props }, ref) => {
    return (
      <div className="flex items-start gap-2">
        <Checkbox
          ref={ref}
          id={id}
          className={cn("cursor-pointer bg-white", className)}
          {...props}
        />
        <div className="grid gap-2">
          {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
          {description && <Text className="text-muted-foreground text-sm">{description}</Text>}
        </div>
      </div>
    );
  },
);
