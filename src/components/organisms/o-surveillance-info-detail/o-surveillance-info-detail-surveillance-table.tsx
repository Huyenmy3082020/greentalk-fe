"use client";

import React from "react";
import { useTranslation } from "react-i18next";

import { getOSurveillanceInfoDetailSurveillanceColumns } from "./o-surveillance-info-detail-surveillance-columns";

import type { SurveillanceInfoDetailMode, SurveillanceInfoDetailRow } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { H6 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks";

interface OSurveillanceInfoDetailSurveillanceTableProps {
  mode: SurveillanceInfoDetailMode;
  rows: SurveillanceInfoDetailRow[];
  selectedPeriodGroupId: number | null;
  isLoading: boolean;
  onSelectRow: (periodGroupId: number) => void;
}

export const OSurveillanceInfoDetailSurveillanceTable = ({
  mode,
  rows,
  selectedPeriodGroupId,
  isLoading,
  onSelectRow,
}: OSurveillanceInfoDetailSurveillanceTableProps) => {
  const { t } = useTranslation("surveillance-info");
  const minTableWidth = React.useMemo(() => {
    if (mode === "demand") return "min-w-[1180px]";
    if (mode === "analog") return "min-w-[1040px]";
    return "min-w-[920px]";
  }, [mode]);

  const columns = React.useMemo<ColumnDef<SurveillanceInfoDetailRow>[]>(
    () =>
      getOSurveillanceInfoDetailSurveillanceColumns({
        t,
        mode,
        selectedPeriodGroupId,
        onSelectRow,
      }),
    [t, mode, selectedPeriodGroupId, onSelectRow],
  );

  const { table } = useTable<SurveillanceInfoDetailRow>({
    data: rows,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.periodGroupId),
    shallow: false,
    clearOnDefault: true,
  });

  return (
    <div className="flex flex-col gap-2">
      <H6 className="text-slate-900">{t("detail.surveillanceTable.title")}</H6>
      <ATable
        table={table}
        className={minTableWidth}
        isLoading={isLoading}
        classNames={{
          wrapper: "!flex-none gap-0",
          container:
            "!h-auto !min-h-0 rounded-2xl border border-gray-200 bg-white p-3 shadow-none [&_[data-slot=table-container]]:h-[240px] md:[&_[data-slot=table-container]]:h-[280px] xl:[&_[data-slot=table-container]]:h-[320px] [&_[data-slot=table-container]]:overflow-auto",
        }}
        getRowClassName={(row) =>
          row.original.periodGroupId === selectedPeriodGroupId ? "bg-green-50/60" : ""
        }
      />
    </div>
  );
};
