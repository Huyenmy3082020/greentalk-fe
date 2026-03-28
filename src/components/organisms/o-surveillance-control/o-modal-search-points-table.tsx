// o-modal-search-points.tsx
import React, { useEffect } from "react";
import { useTranslation } from "react-i18next";

import { getSearchPointColumns } from "./o-surveillance-control-columns";

import type { SearchPoint } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";

// ---- Props ----
interface OModalSearchPointsTableProps {
  searchPoints: SearchPoint[];
  selectedSearchPoint: SearchPoint | null;
  isLoading: boolean;

  onSelectPoint: (point: SearchPoint) => void;
}

export const OModalSearchPointsTable = ({
  searchPoints,
  selectedSearchPoint,
  isLoading,

  onSelectPoint,
}: OModalSearchPointsTableProps) => {
  const { t } = useTranslation("surveillance-control");

  // ---- Columns ----
  const columns = React.useMemo<ColumnDef<SearchPoint>[]>(
    () => getSearchPointColumns({ t, selectedSearchPoint, onSelectPoint }),
    [t, selectedSearchPoint, onSelectPoint],
  );

  // ---- Table ----
  const { table } = useTable<SearchPoint>({
    data: searchPoints,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.pointId),
    shallow: false,
    clearOnDefault: true,
    enableRowSelection: false,
    defaultColumn: {
      minSize: 60,
      maxSize: 400,
    },
    throttleMs: Infinity,
    queryKeys: {
      sort: `surveillance-control-point-search`,
    },
  });
  useEffect(() => {
    table.resetSorting();
  }, []);
  return (
    <div className="flex flex-col gap-3">
      {/* ---- Group + Search ---- */}

      {/* ---- Table ---- */}
      <ATable
        table={table}
        isLoading={isLoading}
        withPagination={false}
        classNames={{
          wrapper:
            "**:data-[slot=table-container]:max-h-[250px] **:data-[slot=table-container]:min-h-[250px] **:data-[slot=table-container]:!pb-0",
          container: "border",
        }}
      />
    </div>
  );
};
