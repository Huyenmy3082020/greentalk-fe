"use client";

import { ChevronDown, ChevronsUpDown, ChevronUp, EyeOff, X } from "lucide-react";
import { useTranslation } from "react-i18next";

import type { Column } from "@tanstack/react-table";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  const { t } = useTranslation("common");

  if (!column.getCanSort() && !column.getCanHide()) {
    return <div className={cn(className)}>{label}</div>;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "w-full flex h-auto items-center justify-between gap-1.5 rounded-md py-2.5 hover:bg-accent focus:outline-none focus:ring-0 focus:ring-ring data-[state=open]:bg-accent [&_svg]:size-5 [&_svg]:shrink-0 [&_svg]:text-muted-foreground cursor-pointer",
          className,
        )}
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
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-28">
        {column.getCanSort() && (
          <>
            {/* Asc/Desc update TanStack sorting state (see `useTable()` for URL sync). */}
            <DropdownMenuCheckboxItem
              className="relative pr-8 pl-2 [&>span:first-child]:right-2 [&>span:first-child]:left-auto [&_svg]:text-muted-foreground cursor-pointer"
              checked={column.getIsSorted() === "asc"}
              onClick={() => column.toggleSorting(false)}
            >
              <ChevronUp />
              {t("table.columnHeader.asc")}
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              className="relative pr-8 pl-2 [&>span:first-child]:right-2 [&>span:first-child]:left-auto [&_svg]:text-muted-foreground cursor-pointer"
              checked={column.getIsSorted() === "desc"}
              onClick={() => column.toggleSorting(true)}
            >
              <ChevronDown />
              {t("table.columnHeader.desc")}
            </DropdownMenuCheckboxItem>
            {column.getIsSorted() && (
              <DropdownMenuItem
                className="pl-2 [&_svg]:text-muted-foreground"
                onClick={() => column.clearSorting()}
              >
                <X />
                {t("table.columnHeader.reset")}
              </DropdownMenuItem>
            )}
          </>
        )}
        {column.getCanHide() && (
          /**
           * Hide toggles column visibility (does not affect data / filtering).
           * ViewOptions offers similar functionality across all columns.
           */
          <DropdownMenuCheckboxItem
            className="relative pr-8 pl-2 [&>span:first-child]:right-2 [&>span:first-child]:left-auto [&_svg]:text-muted-foreground cursor-pointer"
            checked={!column.getIsVisible()}
            onClick={() => column.toggleVisibility(false)}
          >
            <EyeOff />
            {t("table.columnHeader.hide")}
          </DropdownMenuCheckboxItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
