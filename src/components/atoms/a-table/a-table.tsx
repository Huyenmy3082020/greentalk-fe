import { flexRender, type Table as TanstackTable } from "@tanstack/react-table";
import { useTranslation } from "react-i18next";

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

interface DataTableProps<TData> extends React.ComponentProps<"div"> {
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
}

export function ATable<TData>({
  table,
  actionBar,
  withPagination = false,
  children,
  className,
  ...props
}: DataTableProps<TData>) {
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
        "flex w-full flex-col gap-4 overflow-auto has-data-[state=closed]:gap-2",
        className,
      )}
      {...props}
    >
      {children}
      <div className="overflow-hidden rounded-2xl p-4 bg-white shadow-sm [&_[data-slot=table-container]]:pb-4">
        <Table>
          <TableHeader className="[&_tr]:border-none">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    colSpan={header.colSpan}
                    style={{
                      ...getCommonPinningStyles({ column: header.column }),
                      maxWidth: header.column.columnDef.maxSize,
                    }}
                    className="bg-gray-100 px-4"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      style={{
                        ...getCommonPinningStyles({ column: cell.column }),
                        maxWidth: cell.column.columnDef.maxSize,
                      }}
                      className="px-4 py-3 leading-[18px] truncate"
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={table.getAllColumns().length} className="h-24 text-center">
                  {t("table.common.noResults")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex flex-col gap-2.5">
        {withPagination && <ATablePagination table={table} />}
        {actionBar && table.getFilteredSelectedRowModel().rows.length > 0 && actionBar}
      </div>
    </div>
  );
}
