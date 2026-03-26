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
import { RadioGroup } from "@/components/ui/radio-group";
import { useTable } from "@/hooks";
import { ROUTES } from "@/lib/configs";
import { notification } from "@/lib/notification";
import { cn } from "@/lib/utils";
import { SurveillanceTermType, type MonitoringPeriod } from "@/types";

export const OSurveillanceTermMonitoringTable = () => {
  const navigate = useNavigate();
  const { t } = useTranslation("surveillance-term");
  const {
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
        selectRow: selectedMonitoring,
        onSelectRow: setSelectedMonitoring,
        setRowAction,
      }),
    [t, periodYear, selectedMonitoring, setSelectedMonitoring],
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
        suType: String(termDetail?.surveillanceType),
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
  });
  return (
    <div className="space-y-2">
      <H6>{t("surveillancePeriodTitle")}</H6>
      <RadioGroup
        value={selectedMonitoring?.periodId ?? ""}
        onValueChange={(periodId) => {
          const found = surveillanceList?.find((m) => m.periodId === periodId);
          if (found) setSelectedMonitoring(found);
        }}
        className="relative"
      >
        <ATable
          table={table}
          classNames={{
            container: "**:data-[slot=table-container]:max-h-[268px] overscroll-contain",
          }}
        />
      </RadioGroup>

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
