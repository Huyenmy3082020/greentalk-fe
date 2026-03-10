"use client";

import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";

import { ODeleteSurveillanceDetailDialog } from "./o-delete-surveillance-detail-dialog";
import { getOSurveillanceDetailSettingsColumns } from "./o-surveillance-detail-settings-columns";

import type { SurveillanceDetail, SurveillanceDetailSettings } from "@/types";
import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable, type ATableRowAction } from "@/components/atoms/a-table";
import { H6 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks";
import { ROUTES } from "@/lib/configs";

interface Props {
  isLoading?: boolean;
  detail?: SurveillanceDetail;
  selectSurveillance: SurveillanceDetailSettings | null;
  setSelectSurveillance: React.Dispatch<React.SetStateAction<SurveillanceDetailSettings | null>>;
}

export const OSurveillanceSettingsTable = ({
  detail,
  isLoading,
  selectSurveillance,
  setSelectSurveillance,
}: Props) => {
  const navigate = useNavigate();
  const { t } = useTranslation("surveillance-info");
  const [rowAction, setRowAction] =
    React.useState<ATableRowAction<SurveillanceDetailSettings> | null>(null);

  const columns = React.useMemo<ColumnDef<SurveillanceDetailSettings>[]>(
    () =>
      getOSurveillanceDetailSettingsColumns({
        t,
        detail,
        selectRow: selectSurveillance,
        onSelectRow: setSelectSurveillance,
        setRowAction,
      }),
    [t, detail, selectSurveillance, setSelectSurveillance],
  );

  const handleNavigateTermInfo = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_TERM_INFO);
  };

  const { table } = useTable<SurveillanceDetailSettings>({
    data: detail?.surveillanceInfoDetailBeanList ?? [],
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
        <AButton onClick={handleNavigateTermInfo}>{t("detail.surveillanceRegister")}</AButton>
      </div>
      <ATable table={table} isLoading={isLoading} />
      <ODeleteSurveillanceDetailDialog
        detail={detail}
        open={rowAction?.variant === "delete"}
        detailSettings={rowAction?.row.original}
        onOpenChange={() => setRowAction(null)}
        onSuccess={() => {
          setSelectSurveillance(null);
        }}
      />
    </div>
  );
};
