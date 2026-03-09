"use client";

import React from "react";
import { useTranslation } from "react-i18next";

import { getOSurveillanceDetailSettingsColumns } from "./o-surveillance-detail-settings-columns";

import type { SurveillanceDetailModeType, SurveillanceDetailSettings } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable } from "@/components/atoms/a-table";
import { H6 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks";

interface Props {
  mode: SurveillanceDetailModeType;
  selectSurveillance: SurveillanceDetailSettings | null;
  setSelectSurveillance: React.Dispatch<React.SetStateAction<SurveillanceDetailSettings | null>>;
}

export const OSurveillanceSettingsTable = ({
  mode,
  selectSurveillance,
  setSelectSurveillance,
}: Props) => {
  const { t } = useTranslation("surveillance-info");
  const minTableWidth = React.useMemo(() => {
    if (mode === "demand") return "min-w-[1180px]";
    if (mode === "analog") return "min-w-[1040px]";
    return "min-w-[920px]";
  }, [mode]);

  const columns = React.useMemo<ColumnDef<SurveillanceDetailSettings>[]>(
    () =>
      getOSurveillanceDetailSettingsColumns({
        t,
        mode,
        selectRow: selectSurveillance,
        onSelectRow: setSelectSurveillance,
      }),
    [t, mode, selectSurveillance, setSelectSurveillance],
  );

  const { table } = useTable<SurveillanceDetailSettings>({
    data: [],
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.surveillanceId),
    shallow: false,
    clearOnDefault: true,
  });

  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between items-end">
        <H6 className="text-foreground">{t("detail.surveillanceTable.title")}</H6>
        <AButton className="">{t("detail.surveillanceRegister")}</AButton>
      </div>
      <ATable
        table={table}
        className={minTableWidth}
        // getRowClassName={(row) =>
        //   row.original.periodGroupId === selectedPeriodGroupId ? "bg-green-50/60" : ""
        // }
      />
    </div>
  );
};
