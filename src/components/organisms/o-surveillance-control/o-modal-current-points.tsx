// o-modal-current-points.tsx
import React from "react";
import { useTranslation } from "react-i18next";

import { getCurrentPointColumns } from "./o-surveillance-control-columns";

import type { SurveillanceControlPoint } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { useTable } from "@/hooks";

// ---- Props ----
interface OModalCurrentPointsProps {
  currentPoints: SurveillanceControlPoint[];
  isRestoreFlg: boolean;
  checkedPointIds: string[];
  isAllChecked: boolean;
  onCheckAll: (checked: boolean) => void;
  onCheckPoint: (pointId: string, checked: boolean) => void;
  onDelete: () => void;
}

export const OModalCurrentPoints = ({
  currentPoints,
  isRestoreFlg,
  checkedPointIds,
  isAllChecked,
  onCheckAll,
  onCheckPoint,
  onDelete,
}: OModalCurrentPointsProps) => {
  const { t } = useTranslation("surveillance-control");

  // ---- Columns ----
  const columns = React.useMemo<ColumnDef<SurveillanceControlPoint>[]>(
    () =>
      getCurrentPointColumns({
        t,
        isRestoreFlg,
        checkedPointIds,
        isAllChecked,
        onCheckAll,
        onCheckPoint,
      }),
    [t, isRestoreFlg, checkedPointIds, isAllChecked, onCheckAll, onCheckPoint],
  );

  // ---- Table ----
  const { table } = useTable<SurveillanceControlPoint>({
    data: currentPoints,
    columns,
    pageCount: 1,
    getRowId: (row, index) => `${row.ctlPointId}-${index}`,
    shallow: false,
    clearOnDefault: true,
    enableRowSelection: false,
    // defaultColumn: {
    //   minSize: 60,
    //   maxSize: 400,
    // },
  });

  return (
    <div className="flex flex-col gap-3 p-4 border rounded-2xl">
      {/* ---- Table ---- */}
      <ATable
        table={table}
        isLoading={false}
        withPagination={false}
        classNames={{
          wrapper: "**:data-[slot=table-container]:max-h-[300px]",
          container: "shadow-none",
        }}
      />

      {/* ---- Nút xóa ---- */}
      <div className="flex justify-end">
        <AButton
          variant="outline"
          size="sm"
          className="text-red-500 h-9 border-red-500  hover:text-red-500"
          onClick={onDelete}
        >
          {t("actions.exclusion")}
        </AButton>
      </div>
    </div>
  );
};
