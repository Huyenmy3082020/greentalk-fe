import { cva } from "class-variance-authority";
import { XIcon } from "lucide-react";
import * as React from "react";

import { AFieldLabel } from "../a-field/a-field-label";

import type { AInputProps } from "./a-input.types";

import { InputGroupButton } from "@/components/ui/input-group";
import { cn } from "@/lib/utils";

export const inputVariants = cva(
  [
    "tracking-6",
    "hover:border-ring",
    "file:text-foreground placeholder:text-muted-foreground",
    "selection:bg-primary selection:text-primary-foreground",
    "dark:bg-input/30 border-input",
    "w-full min-w-0 rounded-md border bg-transparent",
    "py-1 shadow-xs",
    "transition-[color,box-shadow] outline-none",
    "file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-100 disabled:hover:border-input",
    "md:text-sm",
    "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[2px]",
    "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40",
    "aria-invalid:border-destructive",
  ].join(" "),
  {
    variants: {
      variant: {
        md: "h-9 px-3 text-sm file:pe-3 file:me-3",
        sm: "h-8 px-2.5 text-xs file:pe-2.5 file:me-2.5",
        lg: "h-10 px-4 text-base file:pe-4 file:me-4",
        xl: "h-11 px-4 text-base file:pe-4 file:me-4",
      },
    },
    defaultVariants: {
      variant: "xl",
    },
  },
);

export const AInput = React.forwardRef<HTMLInputElement, AInputProps>(
  (
    {
      id,
      className,
      variant,
      label,
      classNames,
      required,
      maxLength,
      onKeyDown,
      onChange,
      onClear,
      clearable = false,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? (label ? generatedId : undefined);
    const isComposingRef = React.useRef(false);
    const inputRef = React.useRef<HTMLInputElement | null>(null);

    React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    const handleCompositionStart = () => {
      isComposingRef.current = true;
    };

    const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
      isComposingRef.current = false;

      if (maxLength && e.currentTarget.value.length > maxLength) {
        e.currentTarget.value = e.currentTarget.value.slice(0, maxLength);

        const changeEvent = new Event("input", { bubbles: true });
        e.currentTarget.dispatchEvent(changeEvent);
      }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const currentValue = e.target.value;

      if (maxLength && currentValue.length > maxLength) {
        if (!isComposingRef.current) {
          e.target.value = currentValue.slice(0, maxLength);
        }
      }

      onChange?.(e);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter" && e.nativeEvent.isComposing) {
        e.preventDefault();
        return;
      }

      onKeyDown?.(e);
    };

    const handleReset = () => {
      const input = inputRef.current;
      if (!input) return;

      // Controlled mode: parent quản lý value
      if (onClear) {
        onClear();
      } else {
        // Fallback cho uncontrolled input
        input.value = "";

        const event = new Event("input", { bubbles: true });
        input.dispatchEvent(event);
      }

      input.focus();
    };

    const hasValue = String(props.value ?? "").length > 0;

    return (
      <div
        className={cn(
          "relative w-full group",
          {
            "mt-2.5": !!label,
          },
          classNames?.wrapper,
        )}
      >
        {label && (
          <AFieldLabel
            htmlFor={inputId}
            required={required}
            label={label}
            className={cn(
              "transition-colors",
              "group-focus-within:text-primary",
              "group-has-aria-invalid:text-destructive",
              "group-hover:text-primary",
              "group-has-[input[aria-invalid=true]:hover]:text-destructive",
              "in-data-[slot=card]:bg-card",
              "group-has-disabled:text-muted-foreground group-has-disabled:cursor-not-allowed",
              classNames?.label,
            )}
          />
        )}

        <input
          ref={inputRef}
          id={inputId}
          data-slot="a-input"
          className={cn(inputVariants({ variant }), clearable ? "pr-8" : "", className)}
          maxLength={maxLength}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
          onCompositionStart={handleCompositionStart}
          onCompositionEnd={handleCompositionEnd}
          {...props}
        />

        {clearable && hasValue && (
          <InputGroupButton
            aria-label="Reset"
            type="button"
            size="icon-xs"
            className={cn(
              "absolute right-2 top-1/2 -translate-y-1/2 hover:bg-transparent",
              "cursor-pointer transition",
              hasValue ? "opacity-100" : "opacity-0 pointer-events-none",
            )}
            onClick={handleReset}
            tabIndex={hasValue ? 0 : -1}
          >
            <XIcon size={14} />
          </InputGroupButton>
        )}
      </div>
    );
  },
);

AInput.displayName = "AInput";
