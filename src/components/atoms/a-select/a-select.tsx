import { cva } from "class-variance-authority";
import { X } from "lucide-react";
import React, { Fragment } from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "../a-button";
import { AFieldLabel } from "../a-field";

import type { ASelectEmptyProps, ASelectMenuProps, ASelectProps } from "./a-select.types";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { valueToString } from "@/lib/helpers";
import { cn } from "@/lib/utils";

export const selectVariants = cva(
  `
    w-full cursor-pointer transition-color leading-[18px] py-2.5
    hover:border-ring
    data-[state=open]:border-ring  data-[state=open]:aria-invalid:border-destructive
    disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-100 disabled:hover:border-input
    [&_svg:not([class*='text-'])]:text-gray-400
    focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[2px]

  `,
  {
    variants: {
      size: {
        xl: "!h-11 [&_svg:not([class*='size-'])]:size-6",
        lg: "!h-10 [&_svg:not([class*='size-'])]:size-5",
        md: "!h-9 [&_svg:not([class*='size-'])]:size-4",
        sm: "!h-8 [&_svg:not([class*='size-'])]:size-3",
      },
      variant: {
        default: "",
        ghost: "border-none hover:bg-accent shadow-none",
      },
    },
    defaultVariants: {
      size: "xl",
      variant: "default",
    },
  },
);

/**
 * ASelect
 *
 * Accessible select component that:
 * - Supports flat option lists and grouped options
 * - Shows an optional floating label and required indicator
 * - Displays a customizable empty state when no options are available
 */
export const ASelect = React.forwardRef(
  <T,>(
    {
      id,
      name,
      options,
      className,
      placeholder,
      size,
      label,
      required,
      emptyText,
      disabled,
      value,
      defaultValue,
      variant,
      classNames,
      onChange,
      autoFillValue,
      clearable = false,
      ...props
    }: ASelectProps<T extends object ? T : never>,
    ref: React.Ref<HTMLButtonElement>,
  ) => {
    const hasItems = options && options.length > 0;

    const handleClear = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      e.preventDefault();
      onChange?.("");
    };

    React.useEffect(() => {
      const hasValue = value !== undefined && value !== null && value !== "";
      const hasDefaultValue =
        defaultValue !== undefined && defaultValue !== null && defaultValue !== "";
      if (autoFillValue && !hasValue && !hasDefaultValue && options && options.length > 0) {
        onChange?.(options[0].value, options[0]);
      }
    }, [autoFillValue, options, onChange, value, defaultValue]);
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
            htmlFor={id}
            required={required}
            label={label}
            className={cn(
              "transition-colors",
              "leading-relaxed whitespace-normal",
              // --- NHÓM 1: MẶC ĐỊNH & CARD ---
              "[[data-slot=card]_&]:bg-card",

              // --- NHÓM 2: TRẠNG THÁI BÌNH THƯỜNG (Primary) ---
              // Chỉ hiện màu xanh nếu KHÔNG có lỗi (aria-invalid=false/undefined)
              "group-hover:text-primary",
              "group-focus-within:text-primary",
              "group-has-[[data-state=open]]:text-primary",

              // --- NHÓM 3: TRẠNG THÁI LỖI (Destructive) ---
              // Đặt ở đây để ghi đè hoàn toàn nhóm 2 khi aria-invalid=true
              "group-has-[[aria-invalid=true]]:text-destructive",
              "group-has-[[aria-invalid=true]:hover]:text-destructive/90",
              // Thêm dòng này để khi đang MỞ mà vẫn LỖI thì nó vẫn ĐỎ
              "group-has-[[data-state=open][aria-invalid=true]]:text-destructive",

              // --- NHÓM 4: DISABLED ---
              "group-has-[:disabled]:text-muted-foreground",

              classNames?.label,
            )}
          />
        )}
        <Select
          name={name}
          value={valueToString(value)}
          defaultValue={valueToString(defaultValue)}
          onValueChange={(stringValue) => {
            const currentOption = options?.find(
              (option) => valueToString(option.value) === stringValue,
            );
            if (currentOption) {
              onChange?.(currentOption.value, currentOption);
            }
          }}
        >
          <SelectTrigger
            id={id}
            ref={ref}
            disabled={disabled}
            className={cn(
              selectVariants({ size, variant }),
              {
                "[&>svg]:hidden": clearable && !!value,
              },
              className,
            )}
            {...props}
          >
            <SelectValue placeholder={placeholder} />
            {clearable && !!value && (
              <AButton
                variant="ghost"
                size="sm"
                className="h-auto p-1!"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                }}
                onClick={handleClear}
              >
                <X className="size-4" />
              </AButton>
            )}
          </SelectTrigger>
          <SelectContent>
            {!hasItems && <ASelectEmpty emptyText={emptyText} />}
            {options && <ASelectMenu options={options} className={classNames?.item} />}
          </SelectContent>
        </Select>
      </div>
    );
  },
) as <T extends object>(
  props: ASelectProps<T> & { ref?: React.Ref<HTMLButtonElement> },
) => React.ReactElement;

/**
 * ASelectMenu
 *
 * Renders a list of `SelectItem` options for use inside `ASelect`.
 */
const ASelectMenu = ({ options, className }: ASelectMenuProps) => {
  return (
    <Fragment>
      {options
        .filter((option) => !option.hidden)
        .map((option) => (
          <SelectItem
            data-slot={`select-item-${option.value}`}
            key={valueToString(option.value)}
            value={valueToString(option.value)}
            disabled={option.disabled}
            className={cn(className)}
          >
            {option?.icon}
            {option?.label}
          </SelectItem>
        ))}
    </Fragment>
  );
};

/**
 * ASelectEmpty
 *
 * Simple empty state for `ASelect` that:
 * - Shows a translated default message
 * - Can be overridden via the `emptyText` prop
 */
const ASelectEmpty = ({ emptyText }: ASelectEmptyProps) => {
  const { t } = useTranslation("common");
  return (
    <div data-slot="a-select-empty" className="px-3 py-2 text-sm text-muted-foreground text-center">
      {emptyText ?? t("empty.select")}
    </div>
  );
};
