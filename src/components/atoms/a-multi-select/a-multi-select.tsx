"use client";

import { cva } from "class-variance-authority";
import { Check, X, ChevronDown } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { ABadge, badgeVariants } from "../a-badge";
import { AButton } from "../a-button";
import { AFieldLabel } from "../a-field";

import type { AMultiSelectProps } from "./a-multi-select.types";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export const multiSelectVariants = cva(
  `
   
    w-full justify-between min-h-11 pt-[11px] pb-[7px] cursor-pointer bg-inherit border-input
    hover:bg-inherit hover:border-ring
    disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-100 disabled:hover:border-input
    data-[state=open]:border-ring
    has-[>svg]:px-3
  `,
  {
    variants: {
      size: {
        xl: "min-h-11 [&_svg:not([class*='size-'])]:size-5",
        lg: "min-h-10 [&_svg:not([class*='size-'])]:size-4",
        md: "min-h-9 [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-8 [&_svg:not([class*='size-'])]:size-2",
      },
    },
    defaultVariants: {
      size: "xl",
    },
  },
);

export const AMultiSelect = React.forwardRef<HTMLButtonElement, AMultiSelectProps>(
  (
    {
      id,
      options,
      selected,
      onChange,
      placeholder,
      className,
      maxDisplayed = 3,
      icon,
      label,
      required,
      size = "xl",
      showSearch = true,
      clearable = false,
      classNames,
      ...props
    },
    ref,
  ) => {
    const { t } = useTranslation();
    const [open, setOpen] = React.useState(false);

    const handleSelect = (value: string) => {
      if (selected.includes(value)) {
        onChange(selected.filter((item) => item !== value));
      } else {
        onChange([...selected, value]);
      }
    };

    const handleRemove = (value: string, e: React.MouseEvent) => {
      e.stopPropagation();
      onChange(selected.filter((item) => item !== value));
    };

    const selectedOptions = options.filter((option) => selected.includes(option.value));

    const displayedOptions = selectedOptions.slice(0, maxDisplayed);
    // const remainingCount = selectedOptions.length - maxDisplayed;

    return (
      <div
        className={cn(
          "relative w-auto group",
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
              "transition-color",
              "group-has-data-[state=open]:text-primary",
              "group-has-[[data-slot=popover-trigger]:hover]:text-primary",
              "in-data-[slot=card]:bg-card",
              classNames?.label,
            )}
          />
        )}
        <Popover open={open} onOpenChange={setOpen} modal>
          <PopoverTrigger asChild {...props} ref={ref}>
            <AButton
              name={id}
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className={cn(multiSelectVariants({ size }), className)}
            >
              <div className="flex flex-nowrap gap-1.5 flex-1 overflow-hidden">
                {selectedOptions.length === 0 ? (
                  <span className="text-muted-foreground">{placeholder}</span>
                ) : (
                  <>
                    {displayedOptions.map((option) => (
                      <ABadge
                        key={option.value}
                        variant="default"
                        className={cn(
                          badgeVariants({ size }),
                          "gap-1 pr-1 bg-green-100 text-primary rounded-[4px] border-none min-w-0",
                        )}
                      >
                        {option.label}
                        <button
                          type="button"
                          onClick={(e) => handleRemove(option.value, e)}
                          className="ml-1 rounded-full hover:bg-muted"
                        >
                          <X />
                        </button>
                      </ABadge>
                    ))}
                    {/* {remainingCount > 0 && (
                      <ABadge
                        variant="secondary"
                        className={cn(
                          badgeVariants({ size }),
                          "gap-1 bg-green-100 text-primary rounded-[4px] border-none",
                        )}
                      >
                        {t("multiSelect.other", { count: remainingCount })}
                      </ABadge>
                    )} */}
                  </>
                )}
              </div>
              <div className="flex items-center gap-1">
                {clearable && selectedOptions.length > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onChange([]);
                    }}
                    className="shrink-0 rounded-full p-0.5 hover:bg-muted"
                  >
                    <X className="size-4 opacity-50" />
                  </button>
                )}
                {icon ?? <ChevronDown className="shrink-0 opacity-50" />}
              </div>
            </AButton>
          </PopoverTrigger>
          <PopoverContent
            className={cn(
              "bg-popover rounded-[4px] p-0 w-[var(--radix-popover-trigger-width)]",
              "shadow-[0_4px_8px_rgba(0,0,0,0.08)]",
            )}
            align="start"
          >
            <Command>
              {showSearch && <CommandInput placeholder={t("multiSelect.search")} />}
              <CommandList>
                <CommandEmpty>{t("multiSelect.noResults")}</CommandEmpty>
                <CommandGroup>
                  {options.map((option) => {
                    const isSelected = selected.includes(option.value);
                    return (
                      <CommandItem
                        key={option.value}
                        value={option.value}
                        onSelect={() => handleSelect(option.value)}
                        className="cursor-pointer"
                      >
                        <div
                          className={cn(
                            "mr-2 flex h-4 w-4 items-center justify-center rounded-[4px] border border-primary",
                            isSelected
                              ? "bg-primary text-primary-foreground"
                              : "opacity-50 [&_svg]:invisible",
                          )}
                        >
                          <Check className="h-4 w-4 text-white" />
                        </div>
                        <span>{option.label}</span>
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    );
  },
);

AMultiSelect.displayName = "AMultiSelect";
