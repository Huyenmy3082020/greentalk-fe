"use client";

import React from "react";
import { useTranslation } from "react-i18next";

import { getOSurveillanceInfoDetailAlertColumns } from "./o-surveillance-info-detail-alert-columns";

import type { SurveillanceInfoAlertHistory, SurveillanceInfoDetailMode } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { H6 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks";

interface OSurveillanceInfoDetailAlertTableProps {
  mode: SurveillanceInfoDetailMode;
  data: SurveillanceInfoAlertHistory[];
  isLoading: boolean;
}

export const OSurveillanceInfoDetailAlertTable = ({
  mode,
  data,
  isLoading,
}: OSurveillanceInfoDetailAlertTableProps) => {
  const { t } = useTranslation("surveillance-info");
  const minTableWidth = mode === "demand" ? "min-w-[900px]" : "min-w-[760px]";

  const columns = React.useMemo<ColumnDef<SurveillanceInfoAlertHistory>[]>(
    () => getOSurveillanceInfoDetailAlertColumns({ t, mode }),
    [t, mode],
  );

  const { table } = useTable<SurveillanceInfoAlertHistory>({
    data,
    columns,
    pageCount: 1,
    getRowId: (_, index) => `alert-${index}`,
    shallow: false,
    clearOnDefault: true,
  });

  return (
    <div className="flex flex-col gap-2">
      <H6 className="text-slate-900">{t("detail.alertTable.title")}</H6>
      <ATable
        table={table}
        className={minTableWidth}
        isLoading={isLoading}
        classNames={{
          wrapper: "!flex-none gap-0",
          container:
            "!h-auto !min-h-0 rounded-2xl border border-gray-200 bg-white p-3 shadow-none [&_[data-slot=table-container]]:h-[170px] md:[&_[data-slot=table-container]]:h-[210px] xl:[&_[data-slot=table-container]]:h-[240px] [&_[data-slot=table-container]]:overflow-auto",
        }}
        getRowStyle={(row) => ({
          backgroundColor: row.original.backgroundColor || undefined,
        })}
      />
    </div>
  );
};
