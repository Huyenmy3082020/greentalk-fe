import React from "react";
import { useTranslation } from "react-i18next";

import { getPointConnectColumns } from "./o-group-point-connect-column";
import { OGroupPointConnectFilter } from "./o-group-point-connect-filter";

import type { PointTableRow } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { Body1 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks/use-table";

interface OGroupPointConnectTableSelectProps {
  data: PointTableRow[];
  isLoading: boolean;
  onAdd: (row: PointTableRow) => void;
}
export const OGroupPointConnectTableSelect = ({
  data,
  isLoading,
  onAdd,
}: OGroupPointConnectTableSelectProps) => {
  const { t } = useTranslation("point-group");

  const columns = React.useMemo<ColumnDef<PointTableRow>[]>(
    () => getPointConnectColumns({ t, mode: "select", onAction: onAdd }),
    [t, onAdd],
  );

  const { table } = useTable<PointTableRow>({
    data,
    columns,
    pageCount: 1,
    getRowId: (row) => row.pointId,
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 80,
      maxSize: 800,
    },
  });

  return (
    <div className="space-y-4">
      <div className="min-h-[40px]">
        <Body1 className="font-semibold mb-4">{t("labels.pointGroupSelect")}</Body1>

        <OGroupPointConnectFilter />
      </div>

      {/* Table */}
      <ATable table={table} withPagination={false} isLoading={isLoading} />
    </div>
  );
};
