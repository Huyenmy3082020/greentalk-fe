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

/**
 * Hook tính số badge hiển thị được dựa trên width thực tế của container.
 * Dùng một hidden container để đo width từng badge, sau đó tính xem
 * bao nhiêu badge fit được (trừ đi khoảng dành cho "+N other" badge).
 */
function useAutoFitBadges(
  selectedOptions: { value: string; label: string }[],
  containerRef: React.RefObject<HTMLDivElement | null>,
) {
  const [visibleCount, setVisibleCount] = React.useState(selectedOptions.length);
  const measureRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (selectedOptions.length === 0) {
      setVisibleCount(0);
      return;
    }

    const container = containerRef.current;
    if (!container) {
      setVisibleCount(selectedOptions.length);
      return;
    }

    // Dùng ResizeObserver để tính lại khi container thay đổi kích thước
    const calculate = () => {
      const containerWidth = container.getBoundingClientRect().width;
      if (containerWidth === 0) {
        setVisibleCount(selectedOptions.length);
        return;
      }

      const measurer = measureRef.current;
      if (!measurer) return;

      // Đo width của "+N other" badge (ước lượng cho trường hợp xấu nhất)
      const counterBadgeWidth = 95; // ~width của "+99 other" badge
      const gap = 6; // gap-1.5 = 6px

      let usedWidth = 0;
      let fitCount = 0;

      // Đo từng badge bằng cách render tạm vào measurer
      for (let i = 0; i < selectedOptions.length; i++) {
        const option = selectedOptions[i];

        // Tạo element tạm để đo
        const temp = document.createElement("span");
        temp.style.cssText =
          "display:inline-flex;align-items:center;gap:4px;padding:2px 4px 2px 8px;font-size:inherit;white-space:nowrap;visibility:hidden;position:absolute;";
        temp.textContent = option.label + " ×";
        measurer.appendChild(temp);
        const badgeWidth = temp.getBoundingClientRect().width;
        measurer.removeChild(temp);

        const totalNeeded = usedWidth + badgeWidth + (fitCount > 0 ? gap : 0);

        // Nếu còn badge phía sau, cần dành chỗ cho counter badge
        const hasMore = i < selectedOptions.length - 1;
        const reservedWidth = hasMore ? counterBadgeWidth + gap : 0;

        if (totalNeeded + reservedWidth <= containerWidth) {
          usedWidth = totalNeeded;
          fitCount++;
        } else {
          break;
        }
      }

      // Đảm bảo ít nhất hiển thị 1 badge nếu có selected
      setVisibleCount(Math.max(1, fitCount));
    };

    // Tạo measurer container (hidden)
    if (!measureRef.current) {
      const div = document.createElement("div");
      div.style.cssText =
        "position:absolute;top:0;left:0;height:0;overflow:hidden;pointer-events:none;font:inherit;";
      container.appendChild(div);
      measureRef.current = div;
    }

    calculate();

    const observer = new ResizeObserver(calculate);
    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [selectedOptions, containerRef]);

  return visibleCount;
}

export const AMultiSelect = React.forwardRef<HTMLButtonElement, AMultiSelectProps>(
  (
    {
      id,
      options,
      selected,
      onChange,
      placeholder,
      className,
      // maxDisplayed đã bị loại bỏ — tự động tính dựa trên width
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
    const badgeContainerRef = React.useRef<HTMLDivElement>(null);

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
    const visibleCount = useAutoFitBadges(selectedOptions, badgeContainerRef);

    const displayedOptions = selectedOptions.slice(0, visibleCount);
    const remainingCount = selectedOptions.length - visibleCount;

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
              <div
                ref={badgeContainerRef}
                className="flex flex-nowrap gap-1.5 flex-1 overflow-hidden relative"
              >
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
                          "gap-1 pr-1 bg-green-100 text-primary rounded-[4px] border-none min-w-0 shrink-0",
                        )}
                      >
                        <span className="truncate">{option.label}</span>
                        <button
                          type="button"
                          onClick={(e) => handleRemove(option.value, e)}
                          className="ml-1 rounded-full hover:bg-muted shrink-0 cursor-pointer"
                        >
                          <X />
                        </button>
                      </ABadge>
                    ))}
                    {remainingCount > 0 && (
                      <ABadge
                        variant="secondary"
                        className={cn(
                          badgeVariants({ size }),
                          "gap-1 bg-green-100 text-primary rounded-[4px] border-none shrink-0",
                        )}
                      >
                        {t("multiSelect.other", { count: remainingCount })}
                      </ABadge>
                    )}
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
