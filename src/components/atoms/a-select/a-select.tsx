import { cva } from "class-variance-authority";
import React, { Fragment } from "react";
import { useTranslation } from "react-i18next";

import { AFieldLabel } from "../a-field";

import type { ASelectEmptyProps, ASelectMenuProps, ASelectProps } from "./a-select.types";

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export const selectVariants = cva(
  `
    w-full cursor-pointer transition-all duration-300 leading-[18px] py-2.5
    hover:border-ring
    data-[state=open]:border-ring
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
export const ASelect = React.forwardRef<HTMLButtonElement, ASelectProps>(
  (
    {
      id,
      options,
      groups,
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
    },
    ref,
  ) => {
    const hasItems = (options && options.length > 0) || (groups && groups.length > 0);
    return (
      <div className="relative w-full group">
        {label && (
          <AFieldLabel
            htmlFor={id}
            required={required}
            label={label}
            className={cn(
              "transition-all duration-300",
              "group-has-data-[state=open]:text-primary",
              "group-has-[[data-slot=select-trigger]:hover]:text-primary",
              classNames?.label,
            )}
          />
        )}
        <Select name={id} value={value} defaultValue={defaultValue} onValueChange={onChange}>
          <SelectTrigger
            ref={ref}
            id={id}
            disabled={disabled}
            className={cn(selectVariants({ size, variant }), className)}
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {!hasItems && <ASelectEmpty emptyText={emptyText} />}
            {options && <ASelectMenu options={options} />}
            {groups &&
              groups.map((group, index) => (
                <SelectGroup>
                  {group?.label && <SelectLabel>{group?.label}</SelectLabel>}
                  <ASelectMenu key={index} options={group?.options} />
                </SelectGroup>
              ))}
          </SelectContent>
        </Select>
      </div>
    );
  },
);

/**
 * ASelectMenu
 *
 * Renders a list of `SelectItem` options for use inside `ASelect`.
 */
const ASelectMenu = ({ options }: ASelectMenuProps) => {
  return (
    <Fragment>
      {options
        .filter((option) => !option.hidden)
        .map((option) => (
          <SelectItem
            data-slot={`select-item-${option.value}`}
            key={option.value}
            value={option.value}
            disabled={option.disabled}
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

ASelect.displayName = "ASelect";
