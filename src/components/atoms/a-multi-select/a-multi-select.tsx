"use client";

import { Check, X, ChevronsUpDown } from "lucide-react";
import * as React from "react";

import type { AMultiSelectProps } from "./a-multi-select.types";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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

export const AMultiSelect = React.forwardRef<HTMLButtonElement, AMultiSelectProps>(
  (
    { options, selected, onChange, placeholder, className, maxDisplayed = 3, icon, ...props },
    ref,
  ) => {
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
    const remainingCount = selectedOptions.length - maxDisplayed;

    return (
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild {...props} ref={ref}>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className={cn("w-full justify-between h-auto min-h-10 px-3 py-2", className)}
          >
            <div className="flex flex-wrap gap-1.5 flex-1">
              {selectedOptions.length === 0 ? (
                <span className="text-muted-foreground">{placeholder}</span>
              ) : (
                <>
                  {displayedOptions.map((option) => (
                    <Badge key={option.value} variant="secondary" className="gap-1 pr-1">
                      {option.label}
                      <button
                        type="button"
                        onClick={(e) => handleRemove(option.value, e)}
                        className="ml-1 rounded-full hover:bg-muted"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                  {remainingCount > 0 && (
                    <Badge variant="secondary" className="gap-1">
                      +{remainingCount} khác
                    </Badge>
                  )}
                </>
              )}
            </div>
            {icon ?? <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput placeholder="Tìm kiếm..." />
            <CommandList>
              <CommandEmpty>Không tìm thấy kết quả.</CommandEmpty>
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
                          "mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary",
                          isSelected
                            ? "bg-primary text-primary-foreground"
                            : "opacity-50 [&_svg]:invisible",
                        )}
                      >
                        <Check className="h-4 w-4" />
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
    );
  },
);

AMultiSelect.displayName = "AMultiSelect";
