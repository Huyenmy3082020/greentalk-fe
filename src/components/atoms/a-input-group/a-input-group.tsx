import { cva } from "class-variance-authority";
import * as React from "react";

import { AButton } from "../a-button";
import { AInput } from "../a-input/a-input";

import type {
  AInputGroupAddonProps,
  AInputGroupButtonProps,
  AInputGroupProps,
} from "./a-input-group.types";
import type { AInputProps } from "../a-input/a-input.types";

import {
  InputGroup as InputGroupSn,
  InputGroupAddon as InputGroupAddonSn,
  InputGroupText as InputGroupTextSn,
} from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

/**
 * AInputGroupAddon
 *
 * Addon element for `AInputGroup` that can render:
 * - Plain text content (string/number) inside `InputGroupText`
 * - Arbitrary React nodes as-is
 */
const AInputGroupAddon = React.forwardRef<HTMLDivElement, AInputGroupAddonProps>(
  ({ content, align, className }, ref) => {
    if (typeof content === "string" || typeof content === "number") {
      return (
        <InputGroupAddonSn ref={ref} data-align={align} align={align} className={className}>
          <InputGroupTextSn>{content}</InputGroupTextSn>
        </InputGroupAddonSn>
      );
    }
    return (
      <InputGroupAddonSn ref={ref} data-align={align} align={align} className={className}>
        {content}
      </InputGroupAddonSn>
    );
  },
);

/**
 * AInputGroupInput
 *
 * Internal input control for `AInputGroup` that:
 * - Reuses `AInput` styles and behavior
 * - Removes borders/shadow to blend into the group container
 */
const AInputGroupInput = React.forwardRef<HTMLInputElement, AInputProps>(
  ({ className, ...props }, ref) => {
    return (
      <AInput
        ref={ref}
        data-slot="input-group-control"
        className={cn(
          "flex-1 rounded-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent",
          className,
        )}
        {...props}
      />
    );
  },
);

export const aInputGroupButtonVariants = cva("text-sm shadow-none flex gap-2 items-center", {
  variants: {
    size: {
      xs: "h-6 gap-1 px-2 rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4 has-[>svg]:px-2",
      sm: "h-8 px-2.5 gap-1.5 rounded-md has-[>svg]:px-3",
      "icon-xs": "size-6 rounded-[calc(var(--radius)-5px)] p-0 has-[>svg]:p-0",
      "icon-sm": "size-8 p-0 has-[>svg]:p-0",
    },
  },
  defaultVariants: {
    size: "xs",
  },
});

/**
 * AInputGroupButton
 *
 * Button commonly used alongside grouped inputs, providing:
 * - Compact size variants tailored for input groups
 * - Ghost variant by default for subtle actions
 */
export const AInputGroupButton = React.forwardRef<HTMLButtonElement, AInputGroupButtonProps>(
  ({ className, type = "button", variant = "ghost", size = "xs", ...props }, ref) => {
    return (
      <AButton
        ref={ref}
        type={type}
        data-size={size}
        variant={variant}
        className={cn(aInputGroupButtonVariants({ size }), className)}
        {...props}
      />
    );
  },
);

export const inputGroupVariants = cva("", {
  variants: {
    variant: {
      md: "!h-9",
      sm: "!h-8",
      lg: "!h-10",
      xl: "!h-11",
    },
  },
  defaultVariants: {
    variant: "xl",
  },
});

/**
 * AInputGroup
 *
 * High-level input group component that:
 * - Composes an input with optional start/end addons
 * - Supports custom class names for group and addon slots
 * - Propagates disabled state to the underlying group
 */
export const AInputGroup = React.forwardRef<HTMLInputElement, AInputGroupProps>(
  ({ startAddon, endAddon, classnames, className, variant, ...props }, ref) => {
    const isDisabled = props?.disabled;
    return (
      <InputGroupSn
        className={cn(inputGroupVariants({ variant }), classnames?.group)}
        data-disabled={isDisabled}
        aria-disabled={isDisabled || undefined}
      >
        <AInputGroupInput {...props} ref={ref} className={cn(className, classnames?.input)} />
        {startAddon && <AInputGroupAddon content={startAddon} className={classnames?.start} />}
        {endAddon && (
          <AInputGroupAddon content={endAddon} className={classnames?.end} align="inline-end" />
        )}
      </InputGroupSn>
    );
  },
);

AInputGroup.displayName = "AInputGroup";
