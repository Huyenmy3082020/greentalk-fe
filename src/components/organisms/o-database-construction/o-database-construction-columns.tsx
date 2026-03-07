import type { DatabaseConstructionHistory } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";
import type { TFunction } from "i18next";

import { ATableColumnHeader } from "@/components/atoms/a-table";
import { Body2 } from "@/components/atoms/a-typography";

/**
 * Generate column definitions for the database construction history table.
 * @param t - i18n translation function scoped to "database-construction"
 * @returns Array of column definitions
 */
export const getDatabaseConstructionColumns = (
  t: TFunction,
): ColumnDef<DatabaseConstructionHistory>[] => [
  {
    id: "uploadedAt",
    accessorKey: "uploadedAt",
    header: ({ column }) => (
      <ATableColumnHeader column={column} label={t("historySection.uploadedAt")} />
    ),
    cell: ({ row }) => <Body2>{row.original.uploadedAt}</Body2>,
    enableSorting: true,
    enableHiding: false,
  },
  {
    id: "processedAt",
    accessorKey: "processedAt",
    header: ({ column }) => (
      <ATableColumnHeader column={column} label={t("historySection.processedAt")} />
    ),
    cell: ({ row }) => <Body2>{row.original.processedAt}</Body2>,
    enableSorting: true,
    enableHiding: false,
  },
  {
    id: "result",
    accessorKey: "result",
    header: ({ column }) => (
      <ATableColumnHeader column={column} label={t("historySection.result")} />
    ),
    cell: ({ row }) => <Body2>{row.original.result}</Body2>,
    enableSorting: true,
    enableHiding: false,
  },
];
