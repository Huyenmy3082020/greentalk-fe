import React from "react";
import { useTranslation } from "react-i18next";

import { getDatabaseConstructionColumns } from "./o-database-construction-columns";

import type { DatabaseConstructionHistory } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { H6 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks";

interface ODatabaseConstructionHistoryProps {
  data: DatabaseConstructionHistory[];
  isLoading: boolean;
}

/**
 * History table section showing database construction file reflection records.
 * @param data - Array of history records
 * @param isLoading - Loading state for the table
 */
export const ODatabaseConstructionHistory = ({
  data,
  isLoading,
}: ODatabaseConstructionHistoryProps) => {
  const { t } = useTranslation("database-construction");

  const columns = React.useMemo<ColumnDef<DatabaseConstructionHistory>[]>(
    () => getDatabaseConstructionColumns(t),
    [t],
  );

  const { table } = useTable<DatabaseConstructionHistory>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row) => row.uploadTime,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 100,
      maxSize: 800,
    },
  });

  return (
    <div className="flex flex-col gap-2">
      <H6>{t("historySection.title")}</H6>
      <ATable
        table={table}
        withPagination={false}
        isLoading={isLoading}
        noDataText={t("noDataTable")}
      />
    </div>
  );
};
