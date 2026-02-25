import * as React from "react";

import { aRadioItemVariants } from "./a-radio.variants";

import type { ARadioItemProps, ARadioProps } from "./a-radio.types";

import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";

/**
 * ARadio
 *
 * A composable radio group wrapper.
 * Use with `ARadioItem` children for full layout flexibility.
 *
 * @example
 * ```tsx
 * <ARadio value={mode} onValueChange={setMode}>
 *   <ARadioItem value="a">Option A</ARadioItem>
 *   <ARadioItem value="b">
 *     <span>Option B</span>
 *     <SomeOtherComponent />
 *   </ARadioItem>
 * </ARadio>
 * ```
 */
export const ARadio = React.forwardRef<HTMLDivElement, ARadioProps>(
  ({ className, orientation = "vertical", children, ...props }, ref) => {
    return (
      <RadioGroup
        ref={ref}
        className={cn(
          orientation === "horizontal" ? "flex gap-3" : "flex flex-col gap-3",
          className,
        )}
        {...props}
      >
        {children}
      </RadioGroup>
    );
  },
);

ARadio.displayName = "ARadio";

/**
 * ARadioItem
 *
 * A single radio option with optional label/children.
 * Renders the radio circle + any content passed as children.
 */
export const ARadioItem = React.forwardRef<HTMLButtonElement, ARadioItemProps>(
  ({ value, id, size, disabled, className, children, classNames }, ref) => {
    return (
      <div className={cn("flex items-center gap-2", classNames?.wrapper)}>
        <RadioGroupItem
          ref={ref}
          value={value}
          id={id}
          disabled={disabled}
          className={cn(aRadioItemVariants({ size }), className)}
        />
        {children && <span className={cn("select-none", classNames?.label)}>{children}</span>}
      </div>
    );
  },
);

ARadioItem.displayName = "ARadioItem";
