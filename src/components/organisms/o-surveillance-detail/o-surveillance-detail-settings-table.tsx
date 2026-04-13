"use client";

import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { useShallow } from "zustand/shallow";

import { ODeleteSurveillanceDetailDialog } from "./o-delete-surveillance-detail-dialog";
import { getOSurveillanceDetailSettingsColumns } from "./o-surveillance-detail-settings-columns";

import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable, type ATableRowAction } from "@/components/atoms/a-table";
import { H6 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks";
import { ROUTES, serializeUrl } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { notification } from "@/lib/notification";
import { prefetchSurveillanceTermDetail } from "@/services/hooks";
import { useSurveillanceTermStore } from "@/stores/surveillance-term.store";
import {
  ScheduleCycle,
  SurveillanceTermType,
  SurveillanceTypeKey,
  type SurveillanceDetail,
  type SurveillanceDetailSettings,
} from "@/types";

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

  const { clearBasicInfo } = useSurveillanceTermStore(
    useShallow((state) => ({
      clearBasicInfo: state.clearBasicInfo,
    })),
  );

  const [rowAction, setRowAction] =
    React.useState<ATableRowAction<SurveillanceDetailSettings> | null>(null);

  const surveillanceType = React.useMemo(() => {
    if (detail?.demandFlg === 1) return SurveillanceTermType.DEMAND;
    if (detail?.analogFlg === 1) return SurveillanceTermType.LIMIT;
    else return SurveillanceTermType.SCHEDULE_CYCLE;
  }, [detail]);

  const scheduleCycleType = React.useMemo(() => {
    if (surveillanceType !== SurveillanceTermType.SCHEDULE_CYCLE) return null;
    if (!detail?.surveillanceInfoDetailBeanList?.length) return null;

    return detail.surveillanceInfoDetailBeanList[0].surveillanceTypeKey ===
      SurveillanceTypeKey.CYCLE
      ? ScheduleCycle.SCHEDULE
      : ScheduleCycle.CYCLE;
  }, [detail, surveillanceType]);

  const [expandedStates, setExpandedStates] = React.useState<Map<number, Set<string>>>(new Map());

  const handleExpandChange = (periodGroupId: number, expandedIds: Set<string>) => {
    setExpandedStates((prev) => {
      const newMap = new Map(prev);
      newMap.set(periodGroupId, expandedIds);
      return newMap;
    });
  };

  const columns = React.useMemo<ColumnDef<SurveillanceDetailSettings>[]>(
    () =>
      getOSurveillanceDetailSettingsColumns({
        t,
        detail,
        selectRow: selectSurveillance,
        surveillanceType,
        onSelectRow: setSelectSurveillance,
        setRowAction,
        expandedStates,
        onExpandChange: handleExpandChange,
      }),
    [t, detail, expandedStates, selectSurveillance, surveillanceType, setSelectSurveillance],
  );

  const handleSurveillanceRegister = React.useCallback(async () => {
    clearBasicInfo();
    const pointId = String(detail?.pointId ?? "");
    try {
      await prefetchSurveillanceTermDetail({
        pointId,
      });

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

      if (pointId) {
        navigate(
          serializeUrl(ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_TERM_INFO, {
            pid: pointId,
            suType: String(surveillanceType),
            scheduleCycleType: scheduleCycleType ? String(scheduleCycleType) : null,
          }),
        );
      }
    } catch (error) {
      handleError(error);
    }
  }, [t, detail, surveillanceType, scheduleCycleType, navigate, clearBasicInfo]);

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
      <ATable
        table={table}
        isLoading={isLoading}
        noDataText={t("detail.surveillanceTable.noDataText")}
      />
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
