import { getProcessResultLabel } from "./o-database-construction-helper";

import type { DatabaseConstructionHistory } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";
import { EMPTY_DATA } from "@/lib/constants";

/**
 * Generate column definitions for the database construction history table.
 * @param t - i18n translation function scoped to "database-construction"
 * @returns Array of column definitions
 */

const renderHtml = (html: string) => {
  return { __html: html };
};
export const getDatabaseConstructionColumns = (
  t: TFunction,
): ColumnDef<DatabaseConstructionHistory>[] => [
  {
    id: "uploadTime",
    accessorKey: "uploadTime",
    header: ({ column }) => (
      <ATableColumnHeader column={column} label={t("historySection.uploadedAt")} />
    ),
    cell: ({ row }) => <Body2>{row.original.uploadTime}</Body2>,
    enableSorting: true,
    enableHiding: false,
  },
  {
    id: "processTime",
    accessorKey: "processTime",
    header: ({ column }) => (
      <ATableColumnHeader column={column} label={t("historySection.processedAt")} />
    ),
    cell: ({ row }) => <Body2>{row.original.processTime ?? EMPTY_DATA}</Body2>,
    enableSorting: true,
    enableHiding: false,
  },
  {
    id: "processResult",
    accessorKey: "processResult",
    header: ({ column }) => (
      <ATableColumnHeader column={column} label={t("historySection.result")} />
    ),
    cell: ({ row }) => (
      <Body2
        dangerouslySetInnerHTML={renderHtml(getProcessResultLabel(row.original.processResult, t))}
      />
    ),
    enableSorting: true,
    enableHiding: false,
  },
];
