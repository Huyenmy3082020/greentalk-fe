import { flexRender, type Table as TanstackTable, type Row } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";

import { ALoading } from "../a-loading";
import { Body2 } from "../a-typography";

import { ATablePagination } from "./a-table-pagination";

import type * as React from "react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCommonPinningStyles } from "@/lib/helpers/table-helper";
import { cn } from "@/lib/utils";

interface ATableProps<TData> extends React.ComponentProps<"div"> {
  /**
   * Fully configured TanStack table instance.
   *
   * In this codebase we typically create it via `useTable()` hook
   * to get URL-synced pagination/sorting/filtering and queryKeys injected into meta.
   */
  table: TanstackTable<TData>;
  /**
   * Optional bottom action bar (e.g. bulk delete).
   * It only appears when the user has selected at least 1 row *after filtering*.
   */
  actionBar?: React.ReactNode;
  /**
   * Render the pagination footer (page size + navigation).
   * Default: false.
   *
   * Some screens want a simple client-side table without pagination UI.
   */
  withPagination?: boolean;
  /**
   * Whether the table is loading.
   * Default: false.
   */
  isLoading?: boolean;

  /**
   * Text to display when there is no data.
   * Default: "No results".
   */
  noDataText?: string;
  getRowClassName?: (row: Row<TData>) => string;

  /** ADD: style cho toàn bộ row (dùng alertColor HEX/RGB) */
  getRowStyle?: (row: Row<TData>) => React.CSSProperties;
  classNames?: {
    wrapper?: string;
    container?: string;
  };
}

export function ATable<TData>({
  table,
  actionBar,
  withPagination = false,
  children,
  className,
  isLoading = false,
  noDataText,
  getRowClassName,
  getRowStyle,
  classNames,
}: ATableProps<TData>) {
  const { t } = useTranslation("common");

  return (
    /**
     * Layout:
     * - children: consumer can render toolbars (filters/sort/view) above the grid
     * - table: the data grid itself
     * - pagination + selection action bar: sticky-ish bottom controls
     */
    <div
      className={cn(
        "flex-1 flex w-full flex-col gap-4",
        "sm:min-h-0 sm:h-full",
        classNames?.wrapper,
      )}
    >
      {children && <div className="shrink-0">{children}</div>}
      <div
        className={cn(
          "relative h-full flex-1 min-h-fit sm:min-h-0 3xl:min-h-[500px] rounded-2xl p-4 bg-white shadow-sm",
          "**:data-[slot=table-container]:pb-4 **:data-[slot=table-container]:overflow-y-auto **:data-[slot=table-container]:h-full",
          classNames?.container,
        )}
      >
        <Table className={cn("relative", className)}>
          <TableHeader className="[&_tr]:border-none sticky top-0 left-0 z-10">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const headerClassName = header.column.columnDef.meta?.headerClassName;
                  return (
                    <TableHead
                      key={header.id}
                      colSpan={header.colSpan}
                      style={{
                        ...getCommonPinningStyles({ column: header.column }),
                        maxWidth: header.column.columnDef.maxSize,
                      }}
                      className={cn(
                        "bg-gray-100 px-4 border-b border-b-gray-100",
                        headerClassName,
                        {
                          "bg-green-50 text-primary border-b border-b-primary/50 hover:bg-green-50 hover:text-primary [&_svg]:text-primary":
                            !!header.column.getIsSorted(),
                        },
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>

          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row, rowIndex) => (
                <TableRow
                  key={`${row.id}-${rowIndex}`}
                  data-state={row.getIsSelected() && "selected"}
                  className={cn("border-none", getRowClassName?.(row))}
                  style={getRowStyle?.(row)}
                >
                  {row.getVisibleCells().map((cell) => {
                    const meta = cell.column.columnDef.meta;
                    return (
                      <TableCell
                        key={cell.id}
                        style={{
                          ...getCommonPinningStyles({ column: cell.column }),
                          maxWidth: cell.column.columnDef.maxSize,
                        }}
                        onClick={() => meta?.onCellClick?.(cell, row)}
                        className={cn(
                          "px-4 py-3 leading-[18px] align-middle truncate border-b border-b-slate-200",
                          typeof meta?.cellClassName === "function"
                            ? meta?.cellClassName(cell.row.original)
                            : meta?.cellClassName,
                        )}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    );
                  })}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={table.getAllColumns().length} className="h-24 text-center">
                  <Body2 className="text-slate-400">
                    {noDataText ?? t("table.common.noResults")}
                  </Body2>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/50 z-20">
            <ALoading className="size-6" />
          </div>
        )}
      </div>

      {withPagination && (
        <div className="flex flex-col gap-2.5">
          <ATablePagination table={table} />
          {actionBar && table.getFilteredSelectedRowModel().rows.length > 0 && actionBar}
        </div>
      )}
    </div>
  );
}
