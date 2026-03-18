import React from "react";
import { useTranslation } from "react-i18next";
import { createSearchParams, useNavigate } from "react-router";

import { getOSurveillanceTermMonitoringColumns } from "./o-surveillance-term-monitoring-columns";
import { OSurveillanceTermMonitoringDelete } from "./o-surveillance-term-monitoring-delete";
import { useSurveillanceTermContext } from "./o-surveillance-term-provider";

import type { ColumnDef } from "@tanstack/react-table";

import { AButton } from "@/components/atoms/a-button";
import { ATable, type ATableRowAction } from "@/components/atoms/a-table";
import { H6 } from "@/components/atoms/a-typography";
import { useTable } from "@/hooks";
import { ROUTES } from "@/lib/configs";
import { notification } from "@/lib/notification";
import { cn } from "@/lib/utils";
import { SurveillanceTermType, type MonitoringPeriod } from "@/types";

export const OSurveillanceTermMonitoringTable = () => {
  const navigate = useNavigate();
  const { t } = useTranslation("surveillance-term");
  const { termDetail, periodYear } = useSurveillanceTermContext();
  const [selectedMonitoring, setSelectedMonitoring] = React.useState<MonitoringPeriod | null>(null);
  const [rowAction, setRowAction] = React.useState<ATableRowAction<MonitoringPeriod> | null>(null);

  const handleMonitoringSelect = (selectRow: MonitoringPeriod | null) => {
    setSelectedMonitoring(selectRow);
  };

  const columns = React.useMemo<ColumnDef<MonitoringPeriod>[]>(
    () =>
      getOSurveillanceTermMonitoringColumns({
        t,
        selectRow: selectedMonitoring,
        onSelectRow: handleMonitoringSelect,
        setRowAction,
      }),
    [t, selectedMonitoring],
  );

  const isEditControlVisible =
    termDetail?.surveillanceType === SurveillanceTermType.DEMAND ||
    termDetail?.surveillanceType === SurveillanceTermType.LIMIT;

  const handleNavigateControlSetting = () => {
    if (!selectedMonitoring) {
      notification.error(t("message.notSelectedPeriod"));
      return;
    }
    navigate({
      pathname: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_CONTROL,
      search: createSearchParams({
        pid: String(termDetail?.pointId),
        pgid: termDetail?.periodGroupId ?? "",
        periodId: selectedMonitoring.periodId,
        year: String(periodYear),
        startMM: selectedMonitoring.startDate.substring(0, 2),
        startDD: selectedMonitoring.startDate.substring(2, 4),
        endMM: selectedMonitoring.endDate.substring(0, 2),
        endDD: selectedMonitoring.endDate.substring(2, 4),
        periodSurveillanceType: selectedMonitoring.type,
      }).toString(),
    });
  };

  const handlePeriodChange = () => {
    if (!selectedMonitoring) {
      notification.error(t("message.notSelectedPeriod"));
      return;
    }
  };

  const handleMonitoringEdit = () => {
    if (!selectedMonitoring) {
      notification.error(t("message.notSelectedPeriod"));
      return;
    }
    navigate({
      pathname: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_SETTING,
      search: createSearchParams({
        pid: String(termDetail?.pointId),
        pgid: termDetail?.periodGroupId ?? "",
        periodId: selectedMonitoring.periodId,
        year: String(periodYear),
        startMM: selectedMonitoring.startDate.substring(0, 2),
        startDD: selectedMonitoring.startDate.substring(2, 4),
        endMM: selectedMonitoring.endDate.substring(0, 2),
        endDD: selectedMonitoring.endDate.substring(2, 4),
        periodSurveillanceType: selectedMonitoring.type,
        periodGroupName: termDetail?.periodGroupName ?? "",
        scheduleCycleType: termDetail?.scheduleCycleType ?? "",
        cycle: termDetail?.cycle ?? "",
        maskTime: termDetail?.maskTime ?? "",
        demandUnitId: termDetail?.demandUnitId ?? "",
        demandAiId: termDetail?.demandAiId ?? "",
        averageCalculationId: termDetail?.averageCalculationId ?? "",
      }).toString(),
    });
  };

  const { table } = useTable<MonitoringPeriod>({
    data: termDetail?.surveillanceList ?? [],
    columns,
    pageCount: 1,
    getRowId: (_, index) => `alert-${index}`,
    shallow: false,
    clearOnDefault: true,
  });
  return (
    <div className="space-y-2">
      <H6>{t("surveillancePeriodTitle")}</H6>
      <ATable table={table} />
      <div
        className={cn(
          "flex gap-2 items-center",
          termDetail?.periodGroupId ? "visible" : "invisible",
        )}
      >
        {isEditControlVisible && (
          <AButton onClick={handleNavigateControlSetting}>{t("button.controlSetting")}</AButton>
        )}
        <AButton onClick={handlePeriodChange}>{t("button.periodChange")}</AButton>
        <AButton onClick={handleMonitoringEdit}>{t("button.edit", { ns: "common" })}</AButton>
      </div>
      {rowAction && (
        <OSurveillanceTermMonitoringDelete
          open={rowAction?.variant === "delete"}
          monitoringPeriod={rowAction?.row?.original}
          onOpenChange={() => setRowAction(null)}
          onSuccess={() => {
            setSelectedMonitoring(null);
          }}
        />
      )}
    </div>
  );
};
