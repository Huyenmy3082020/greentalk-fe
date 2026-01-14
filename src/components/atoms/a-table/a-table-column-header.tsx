"use client";

import { ChevronDown, ChevronsUpDown, ChevronUp } from "lucide-react";

import { AButton } from "../a-button";

import type { DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import type { Column } from "@tanstack/react-table";

import { cn } from "@/lib/utils";

export interface ATableColumnHeaderProps<TData, TValue> extends React.ComponentProps<
  typeof DropdownMenuTrigger
> {
  /**
   * TanStack column instance for this header cell.
   * Must be sortable and/or hideable for the dropdown UI to appear.
   */
  column: Column<TData, TValue>;
  /**
   * Display label (usually `column.columnDef.meta.label`).
   */
  label: string;
  subLabel?: string;
}

export function ATableColumnHeader<TData, TValue>({
  column,
  label,
  subLabel,
  className,
  ...props
}: ATableColumnHeaderProps<TData, TValue>) {
  if (!column.getCanSort() && !column.getCanHide()) {
    return <div className={cn(className)}>{label}</div>;
  }

  return (
    <AButton
      variant="ghost"
      className={cn(
        "px-0! w-full flex h-auto items-center justify-between gap-1.5 rounded-none py-2.5 focus:outline-none focus:ring-0 focus:ring-ring data-[state=open]:bg-accent [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground cursor-pointer hover:bg-transparent",
        {
          "hover:text-primary": !!column.getIsSorted(),
        },
        className,
      )}
      onClick={(e) => {
        if (!column.getCanSort()) return;
        e.stopPropagation();
        e.preventDefault();

        const isSorted = column.getIsSorted();
        if (!isSorted) {
          column.toggleSorting(true);
        } else if (isSorted === "desc") {
          column.toggleSorting(false);
        } else if (isSorted === "asc") {
          column.clearSorting();
        }
      }}
      {...props}
    >
      <div className="[&_p]:leading-[18px]">
        <p>{label}</p>
        <p>{subLabel}</p>
      </div>
      {column.getCanSort() &&
        (column.getIsSorted() === "desc" ? (
          <ChevronDown />
        ) : column.getIsSorted() === "asc" ? (
          <ChevronUp />
        ) : (
          <ChevronsUpDown />
        ))}
    </AButton>
  );
}
