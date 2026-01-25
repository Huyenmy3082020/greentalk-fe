import * as React from "react";

import { AFieldLabel } from "../a-field/a-field-label";

import { inputVariants } from "./a-input";

import type { InputNumberProps } from "./a-input.types";

import { cn } from "@/lib/utils";

export const AInputNumber = React.forwardRef<HTMLInputElement, InputNumberProps>(
  (
    {
      className,
      onChange,
      onKeyDown,
      label,
      classNames,
      required,
      id,
      variant,
      defaultValue,
      value,
      ...props
    },
    ref,
  ) => {
    const generatedId = React.useId();
    const inputId = id ?? (label ? generatedId : undefined);
    // Chuyển đổi defaultValue từ number sang string nếu cần
    const initialValue =
      defaultValue !== undefined ? String(defaultValue) : value !== undefined ? String(value) : "";

    const [internalValue, setInternalValue] = React.useState(initialValue);

    // Đồng bộ giá trị từ ngoài
    React.useEffect(() => {
      if (value !== undefined) {
        setInternalValue(String(value));
      }
    }, [value]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = e.target.value;

      // Cho phép string rỗng hoặc chỉ chứa số
      if (newValue === "" || /^\d+$/.test(newValue)) {
        setInternalValue(newValue);
        // Gọi onChange với event để React Hook Form nhận được
        if (onChange) {
          onChange(newValue);
        }
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      // Chỉ cho phép số, Backspace, Delete, ArrowLeft, ArrowRight, Tab
      const allowedKeys = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "Tab"];

      if (!allowedKeys.includes(e.key) && !/^\d$/.test(e.key)) {
        e.preventDefault();
      }

      onKeyDown?.(e);
    };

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
          type="text"
          inputMode="numeric"
          ref={ref}
          className={cn(inputVariants({ variant }), className)}
          value={internalValue}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          {...props}
        />
      </div>
    );
  },
);
AInputNumber.displayName = "AInputNumber";
