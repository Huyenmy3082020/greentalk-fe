import React from "react";
import { useTranslation } from "react-i18next";

import { getOPointDetailColumn } from "./o-point-detail-column";

import type { PointListPage } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";
type OPointDetailTableProps = {
  data: PointListPage[];
  pointType: string;
};
export const OPointDetailTable = ({ data, pointType }: OPointDetailTableProps) => {
  const { t } = useTranslation("list");

  const columns = React.useMemo<ColumnDef<PointListPage>[]>(
    () => getOPointDetailColumn({ t, pointType }),
    [t, pointType],
  );

  const { table } = useTable<PointListPage>({
    data: data,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.pointId) + String(row.pointTypeName),
    shallow: false,
    clearOnDefault: true,
    defaultColumn: {
      minSize: 60,
      maxSize: 800,
    },
  });
  return (
    <div className="w-full max-h-[500px] overflow-y-auto overflow-x-auto">
      <ATable table={table} withPagination={false} />
    </div>
  );
};
