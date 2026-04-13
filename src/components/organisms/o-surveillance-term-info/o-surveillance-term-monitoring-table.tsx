import React, { Fragment } from "react";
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
  const {
    basicInfo,
    termDetail,
    periodYear,
    surveillanceList,
    selectedMonitoring,
    setOpenPeriodDatePopup,
    setSelectedMonitoring,
    params,
    onBack,
  } = useSurveillanceTermContext();
  const [rowAction, setRowAction] = React.useState<ATableRowAction<MonitoringPeriod> | null>(null);

  const columns = React.useMemo<ColumnDef<MonitoringPeriod>[]>(
    () =>
      getOSurveillanceTermMonitoringColumns({
        t,
        year: periodYear,
        setRowAction,
      }),
    [t, periodYear],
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
        suType: params.suType,
        peropdBaseFlag: selectedMonitoring.type,
      }).toString(),
    });
  };

  const handlePeriodChange = () => {
    if (!selectedMonitoring) {
      notification.error(t("message.notSelectedPeriod"));
      return;
    }
    setOpenPeriodDatePopup(true);
  };

  const handleMonitoringEdit = () => {
    if (!selectedMonitoring) {
      notification.error(t("message.notSelectedPeriod"));
      return;
    }

    const startMM = selectedMonitoring.startDate.substring(0, 2);
    const startDD = selectedMonitoring.startDate.substring(2, 4);
    const endMM = selectedMonitoring.endDate.substring(0, 2);
    const endDD = selectedMonitoring.endDate.substring(2, 4);

    navigate({
      pathname: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_SETTING,
      search: createSearchParams({
        pid: String(termDetail?.pointId),
        pgid: termDetail?.periodGroupId ?? "",
        periodId: selectedMonitoring.periodId,
        periodGroupName: termDetail?.periodGroupName ?? "",
        year: String(periodYear),
        startMM,
        startDD,
        endMM,
        endDD,
        periodSurveillanceType: selectedMonitoring.type,
        suType: String(termDetail?.surveillanceType),
        scheduleCycleType: termDetail?.scheduleCycleType ?? "",
        cycle: basicInfo?.cycle ?? "",
        demandUnitId: basicInfo?.demandUnitId ?? "",
        demandAiId: basicInfo?.demandAiId ?? "",
        maskTime: basicInfo?.maskTime ?? "",
        averageCalculationId: basicInfo?.averageCalculationId ?? "",
      }).toString(),
    });
  };

  const { table } = useTable<MonitoringPeriod>({
    data: surveillanceList,
    columns,
    pageCount: 1,
    getRowId: (row) => String(row.periodId),
    shallow: false,
    clearOnDefault: true,
    meta: {
      selectRow: selectedMonitoring,
      onSelectRow: setSelectedMonitoring,
    },
  });
  return (
    <div className="space-y-2">
      <H6>{t("surveillancePeriodTitle")}</H6>
      <ATable
        table={table}
        classNames={{
          container: "**:data-[slot=table-container]:max-h-[268px] overscroll-contain",
        }}
        noDataText={t("noDataTable")}
      />
      <div className={cn("flex gap-2 items-center flex-wrap pb-4")}>
        {termDetail?.periodGroupId && (
          <Fragment>
            {isEditControlVisible && (
              <AButton onClick={handleNavigateControlSetting}>{t("button.controlSetting")}</AButton>
            )}
            <AButton onClick={handlePeriodChange}>{t("button.periodChange")}</AButton>
            <AButton onClick={handleMonitoringEdit}>{t("button.edit", { ns: "common" })}</AButton>
          </Fragment>
        )}
        <AButton variant="outline" onClick={() => onBack()}>
          {t("button.back", { ns: "common" })}
        </AButton>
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
