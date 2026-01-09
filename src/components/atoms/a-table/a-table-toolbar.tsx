"use client";

import { X } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";

import { ATableDateFilter } from "./a-table-date-filter";
import { ATableFacetedFilter } from "./a-table-faceted-filter";
import { ATableSliderFilter } from "./a-table-slider-filter";
import { ATableViewOptions } from "./a-table-view-options";

import type { Column, Table } from "@tanstack/react-table";

import { MInputSearch } from "@/components/molecules/m-input-search";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ATableToolbarProps<TData> extends React.ComponentProps<"div"> {
  /**
   * TanStack table instance.
   *
   * This toolbar uses column metadata (`columnDef.meta.variant`) to auto-render
   * a set of simple filter controls for all filterable columns.
   */
  table: Table<TData>;
  /**
   * When true, show the "View" button (column visibility toggles) on desktop.
   */
  isViewOptions?: boolean;
  /**
   * When true, show the "Reset" button.
   */
  isRest?: boolean;
}

export function ATableToolbar<TData>({
  table,
  children,
  className,
  isViewOptions = false,
  isRest = false,
  ...props
}: ATableToolbarProps<TData>) {
  const { t } = useTranslation("common");
  const isFiltered = table.getState().columnFilters.length > 0;

  const columns = React.useMemo(
    /**
     * Only render filter controls for columns that TanStack marks as filterable.
     * Note: actual UI selection happens in `ATableToolbarFilter` based on `columnDef.meta.variant`.
     */
    () => table.getAllColumns().filter((column) => column.getCanFilter()),
    [table],
  );

  const onReset = React.useCallback(() => {
    /**
     * Clears TanStack columnFilters state. If your table is created by `useTable()`,
     * this will also update the URL query params through `onColumnFiltersChange`.
     */
    table.resetColumnFilters();
  }, [table]);

  return (
    <div
      role="toolbar"
      aria-orientation="horizontal"
      className={cn("flex w-full items-start justify-between gap-2 p-1", className)}
      {...props}
    >
      <div className="flex flex-1 flex-wrap items-center gap-2">
        {columns.map((column) => (
          <ATableToolbarFilter key={column.id} column={column} />
        ))}
        {isRest && isFiltered && (
          <Button
            aria-label={t("table.common.resetFilters")}
            variant="outline"
            size="sm"
            className="border-dashed"
            onClick={onReset}
          >
            <X />
            {t("table.common.reset")}
          </Button>
        )}
      </div>
      <div className="flex items-center gap-2">
        {children}
        <React.Activity mode={isViewOptions ? "visible" : "hidden"}>
          <ATableViewOptions table={table} align="end" />
        </React.Activity>
      </div>
    </div>
  );
}
interface ATableToolbarFilterProps<TData> {
  /**
   * A single TanStack column. Rendering is driven by `column.columnDef.meta.variant`.
   */
  column: Column<TData>;
}

function ATableToolbarFilter<TData>({ column }: ATableToolbarFilterProps<TData>) {
  {
    const { t } = useTranslation();
    const columnMeta = column.columnDef.meta;

    const onFilterRender = React.useCallback(() => {
      if (!columnMeta?.variant) return null;

      switch (columnMeta.variant) {
        case "text": {
          /**
           * `column.getFilterValue()` / `setFilterValue()` read/write TanStack's columnFilters state.
           * Value is treated as string here.
           * Use keyPrefix instead of t() in table columns
           * @example
           * meta: {
           * label: "point-info:pointName",
           * variant: "text",
           * },
           */
          const placeholder = columnMeta.placeholder ?? columnMeta.label;
          return (
            <MInputSearch
              placeholder={t(placeholder ?? "")}
              value={(column.getFilterValue() as string) ?? ""}
              onSearch={(value) => column.setFilterValue(value)}
              className="w-40 lg:w-56"
            />
          );
        }
        case "number": {
          const placeholder = columnMeta.placeholder ?? columnMeta.label;
          return (
            <div className="relative">
              <Input
                type="number"
                inputMode="numeric"
                placeholder={t(placeholder ?? "")}
                value={(column.getFilterValue() as string) ?? ""}
                onChange={(event) => column.setFilterValue(event.target.value)}
                className={cn("h-8 w-[120px]", columnMeta.unit && "pr-8")}
              />
              {columnMeta.unit && (
                <span className="absolute top-0 right-0 bottom-0 flex items-center rounded-r-md bg-accent px-2 text-muted-foreground text-sm">
                  {columnMeta.unit}
                </span>
              )}
            </div>
          );
        }
        case "range": {
          const title = columnMeta.placeholder ?? column.id;
          /**
           * Slider-based range filter. Expects `meta.range` or uses faceted min/max values.
           * Writes `[min,max]` into TanStack filter value.
           */
          return <ATableSliderFilter column={column} title={t(title)} />;
        }
        case "date":
        case "dateRange": {
          const title = columnMeta.placeholder ?? column.id;
          /**
           * Date picker filter:
           * - `date`: stores a single timestamp (number) as filter value
           * - `dateRange`: stores `[from,to]` timestamps as filter value
           */
          return (
            <ATableDateFilter
              column={column}
              title={t(title)}
              multiple={columnMeta.variant === "dateRange"}
            />
          );
        }

        case "select":
        case "multiSelect": {
          const title = columnMeta.placeholder ?? column.id;
          /**
           * Faceted options filter:
           * - `select`: stores `[value]` array (single selection)
           * - `multiSelect`: stores `string[]`
           */
          return (
            <ATableFacetedFilter
              column={column}
              title={t(title)}
              options={columnMeta.options ?? []}
              multiple={columnMeta.variant === "multiSelect"}
            />
          );
        }
        default:
          return null;
      }
    }, [t, column, columnMeta]);

    return onFilterRender();
  }
}
