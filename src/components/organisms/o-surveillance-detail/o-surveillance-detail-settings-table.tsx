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
import { ROUTES, serializeUrl } from "@/lib/configs";
import { notification } from "@/lib/notification";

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

  const handleSurveillanceRegister = React.useCallback(() => {
    // Demand has already been registered
    if (detail?.demandFlg === 1 && detail?.demandCount > 0) {
      notification.error(t("detail.message.registerDemand"));
      return;
    }

    // Schedule/Cycle has already registered 2
    if (detail?.demandFlg === 0 && detail?.analogFlg === 0 && detail?.demandCount > 0) {
      notification.error(t("detail.message.registerScheduleCycle"));
      if (detail?.demandCount > 1) {
        return;
      }
    }

    if (detail?.pointId) {
      navigate(
        serializeUrl(ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_TERM_INFO, {
          pid: String(detail?.pointId),
        }),
      );
    }
  }, [t, detail, navigate]);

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
        <AButton onClick={handleSurveillanceRegister}>{t("detail.surveillanceRegister")}</AButton>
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
