import { cva } from "class-variance-authority";
import * as React from "react";

import { Content1 } from "../a-typography";

import type { ARadioGroupProps } from "./a-radio-group.types";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

export const radioGroupVariants = cva("", {
  variants: {
    variant: {
      default: "grid gap-3",
      horizontal: "flex gap-3",
      vertical: "flex flex-col gap-3",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export const radioGroupItemVariants = cva(
  `
    [&_svg]:fill-current [&_svg]:text-current
    peer aspect-square rounded-full border outline-hidden ring-offset-background focus:outline-none focus-visible:ring-2
    focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50
    aria-invalid:border-destructive/60 aria-invalid:ring-destructive/10 dark:aria-invalid:border-destructive dark:aria-invalid:ring-destructive/20
    [[data-invalid=true]_&]:border-destructive/60 [[data-invalid=true]_&]:ring-destructive/10  dark:[[data-invalid=true]_&]:border-destructive dark:[[data-invalid=true]_&]:ring-destructive/20
    border-input text-primary data-[state=checked]:bg-primary data-[state=checked]:border-primary data-[state=checked]:text-primary-foreground
  `,
  {
    variants: {
      size: {
        sm: "size-4.5 [&_svg]:size-2",
        md: "size-5 [&_svg]:size-2.5",
        lg: "size-5.5 [&_svg]:size-3",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

/**
 * ARadioGroup
 *
 * Enhanced radio group component with variant support.
 * Built on top of Radix UI RadioGroup primitive.
 */
export const ARadioGroup = React.forwardRef<HTMLDivElement, ARadioGroupProps>(
  ({ className, variant, items, size, name, ...props }, ref) => {
    return (
      <RadioGroup
        ref={ref}
        name={name}
        className={cn(radioGroupVariants({ variant }), className)}
        {...props}
      >
        {items?.map((item) => (
          <div key={item.id} className="flex items-center gap-2">
            <RadioGroupItem
              value={item.value}
              id={item.id}
              className={cn(radioGroupItemVariants({ size }))}
            />
            <Content1>{item.label}</Content1>
          </div>
        ))}
      </RadioGroup>
    );
  },
);

ARadioGroup.displayName = "ARadioGroup";
