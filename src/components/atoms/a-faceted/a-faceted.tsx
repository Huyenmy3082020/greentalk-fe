"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import * as React from "react";

import type { AFacetedContextValue, AFacetedProps, AFacetedValue } from "./a-faceted.types";

import { Badge } from "@/components/ui/badge";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const AFacetedContext = React.createContext<AFacetedContextValue<boolean> | null>(null);

function useAFacetedContext(name: string) {
  const context = React.useContext(AFacetedContext);
  if (!context) {
    throw new Error(`\`${name}\` must be within AFaceted`);
  }
  return context;
}

function AFaceted<Multiple extends boolean = false>(props: AFacetedProps<Multiple>) {
  const {
    open: openProp,
    onOpenChange: onOpenChangeProp,
    value,
    onValueChange,
    children,
    multiple = false,
    ...AfacetedProps
  } = props;

  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false);
  const isControlled = openProp !== undefined;
  const open = isControlled ? openProp : uncontrolledOpen;

  const onOpenChange = React.useCallback(
    (newOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(newOpen);
      }
      onOpenChangeProp?.(newOpen);
    },
    [isControlled, onOpenChangeProp],
  );

  const onItemSelect = React.useCallback(
    (selectedValue: string) => {
      if (!onValueChange) return;

      if (multiple) {
        const currentValue = (Array.isArray(value) ? value : []) as string[];
        const newValue = currentValue.includes(selectedValue)
          ? currentValue.filter((v) => v !== selectedValue)
          : [...currentValue, selectedValue];
        onValueChange(newValue as AFacetedValue<Multiple>);
      } else {
        if (value === selectedValue) {
          onValueChange(undefined);
        } else {
          onValueChange(selectedValue as AFacetedValue<Multiple>);
        }

        requestAnimationFrame(() => onOpenChange(false));
      }
    },
    [multiple, value, onValueChange, onOpenChange],
  );

  const contextValue = React.useMemo<AFacetedContextValue<typeof multiple>>(
    () => ({ value, onItemSelect, multiple }),
    [value, onItemSelect, multiple],
  );

  return (
    <AFacetedContext.Provider value={contextValue}>
      <Popover open={open} onOpenChange={onOpenChange} {...AfacetedProps}>
        {children}
      </Popover>
    </AFacetedContext.Provider>
  );
}

function AFacetedTrigger(props: React.ComponentProps<typeof PopoverTrigger>) {
  const { className, children, ...triggerProps } = props;

  return (
    <PopoverTrigger {...triggerProps} className={cn("justify-between text-left", className)}>
      {children}
    </PopoverTrigger>
  );
}

interface AFacetedBadgeListProps extends React.ComponentProps<"div"> {
  options?: { label: string; value: string }[];
  max?: number;
  badgeClassName?: string;
  placeholder?: string;
}

function AFacetedBadgeList(props: AFacetedBadgeListProps) {
  const {
    options = [],
    max = 2,
    placeholder = "Select options...",
    className,
    badgeClassName,
    ...badgeListProps
  } = props;

  const context = useAFacetedContext("AFacetedBadgeList");
  const values = Array.isArray(context.value)
    ? context.value
    : ([context.value].filter(Boolean) as string[]);

  const getLabel = React.useCallback(
    (value: string) => {
      const option = options.find((opt) => opt.value === value);
      return option?.label ?? value;
    },
    [options],
  );

  if (!values || values.length === 0) {
    return (
      <div {...badgeListProps} className="flex w-full items-center gap-1 text-muted-foreground">
        {placeholder}
        <ChevronsUpDown className="ml-auto size-4 shrink-0 opacity-50" />
      </div>
    );
  }

  return (
    <div {...badgeListProps} className={cn("flex flex-wrap items-center gap-1", className)}>
      {values.length > max ? (
        <Badge variant="secondary" className={cn("rounded-sm px-1 font-normal", badgeClassName)}>
          {values.length} selected
        </Badge>
      ) : (
        values.map((value) => (
          <Badge
            key={value}
            variant="secondary"
            className={cn("rounded-sm px-1 font-normal", badgeClassName)}
          >
            <span className="truncate">{getLabel(value)}</span>
          </Badge>
        ))
      )}
    </div>
  );
}

function AFacetedContent(props: React.ComponentProps<typeof PopoverContent>) {
  const { className, children, ...contentProps } = props;

  return (
    <PopoverContent
      {...contentProps}
      align="start"
      className={cn("w-[200px] origin-(--radix-popover-content-transform-origin) p-0", className)}
    >
      <Command>{children}</Command>
    </PopoverContent>
  );
}

const AFacetedInput = CommandInput;

const AFacetedList = CommandList;

const AFacetedEmpty = CommandEmpty;

const AFacetedGroup = CommandGroup;

interface AFacetedItemProps extends React.ComponentProps<typeof CommandItem> {
  value: string;
}

function AFacetedItem(props: AFacetedItemProps) {
  const { value, onSelect, className, children, ...itemProps } = props;
  const context = useAFacetedContext("AFacetedItem");

  const isSelected = context.multiple
    ? Array.isArray(context.value) && context.value.includes(value)
    : context.value === value;

  const onItemSelect = React.useCallback(
    (currentValue: string) => {
      if (onSelect) {
        onSelect(currentValue);
      } else if (context.onItemSelect) {
        context.onItemSelect(currentValue);
      }
    },
    [onSelect, context],
  );

  return (
    <CommandItem
      aria-selected={isSelected}
      data-selected={isSelected}
      className={cn("gap-2", className)}
      onSelect={() => onItemSelect(value)}
      {...itemProps}
    >
      <span
        className={cn(
          "flex size-4 items-center justify-center rounded-sm border border-primary",
          isSelected ? "bg-primary text-primary-foreground" : "opacity-50 [&_svg]:invisible",
        )}
      >
        <Check className="size-4" />
      </span>
      {children}
    </CommandItem>
  );
}

const AFacetedSeparator = CommandSeparator;

export {
  AFaceted,
  AFacetedBadgeList,
  AFacetedContent,
  AFacetedEmpty,
  AFacetedGroup,
  AFacetedInput,
  AFacetedItem,
  AFacetedList,
  AFacetedSeparator,
  AFacetedTrigger,
};
