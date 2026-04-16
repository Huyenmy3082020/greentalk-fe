"use client";

import React from "react";
import { useTranslation } from "react-i18next";

import { getOSurveillanceInfoDetailAlertColumns } from "./o-surveillance-detail-alert-columns";

import type { SurveillanceDetail, SurveillanceDetailAlertHistory } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { ATable } from "@/components/atoms/a-table";
import { H6 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks";

interface Props {
  data?: SurveillanceDetailAlertHistory[];
  detail?: SurveillanceDetail;
  isLoading?: boolean;
  isNoDataAlert?: boolean;
}
export const OSurveillanceInfoDetailAlertTable = ({
  detail,
  data,
  isLoading,
  isNoDataAlert,
}: Props) => {
  const { t } = useTranslation("surveillance-info");

  const columns = React.useMemo<ColumnDef<SurveillanceDetailAlertHistory>[]>(
    () => getOSurveillanceInfoDetailAlertColumns({ t, detail }),
    [t, detail],
  );

  const { table } = useTable<SurveillanceDetailAlertHistory>({
    data: data ?? [],
    columns,
    pageCount: 1,
    getRowId: (_, index) => `alert-${index}`,
    shallow: false,
    clearOnDefault: true,
  });

  return (
    <div className="col-span-1 @5xl:col-span-6 flex flex-col gap-2">
      <H6 className="text-slate-900">{t("detail.alertTable.title")}</H6>
      <div className="w-full min-h-0 @5xl:min-h-[252px]">
        <ATable
          isLoading={isLoading}
          table={table}
          getRowStyle={(row) => ({
            backgroundColor:
              row.original.alertRestorationTime === null ? row.original.bgcolor : undefined,
          })}
          noDataText={
            isNoDataAlert
              ? t("detail.alertTable.noDataTextAlter")
              : t("detail.alertTable.noDataText")
          }
        />
      </div>
    </div>
  );
};
