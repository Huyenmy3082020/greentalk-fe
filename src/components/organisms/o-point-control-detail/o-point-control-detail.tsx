import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";

import { OPointControlDetailInfo } from "./o-point-control-detail-info";
import { OPointControlDetailMonitoring } from "./o-point-control-detail-monitoring";
import { OPointControlDetailSettingTable } from "./o-point-control-detail-setting-table";

import type { ControlDetailPoint, ControlMonitoringRow, ControlSettingRow } from "@/types";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/configs";
import {
  useControlDetailMutations,
  useControlDetailQuery,
  useControlMonitoringQuery,
  useControlSettingsQuery,
} from "@/services/hooks";

/**
 * Description: Mock data for the control detail screen.
 * Will be replaced with API data when endpoints are available.
 */
const MOCK_POINT_INFO: ControlDetailPoint = {
  pointId: "1",
  pointName: "テストDo2",
  device: "リモートI/O（Do16点） (R7E-DC16A)",
  measureType: "Do ()",
};

const MOCK_MONITORING_DATA: ControlMonitoringRow[] = [
  {
    id: "1",
    timeRange: "00-00 ～ 24-00",
    upperOccurrence: "ON",
    upperRecovery: "ー",
    lowerOccurrence: "ー",
    lowerRecovery: "ー",
  },
  {
    id: "2",
    timeRange: "00-00 ～ 24-00",
    upperOccurrence: "ON",
    upperRecovery: "ー",
    lowerOccurrence: "ー",
    lowerRecovery: "ー",
  },
  {
    id: "3",
    timeRange: "00-00 ～ 24-00",
    upperOccurrence: "ON",
    upperRecovery: "ー",
    lowerOccurrence: "ー",
    lowerRecovery: "ー",
  },
];

const MOCK_SETTING_DATA: ControlSettingRow[] = [
  {
    id: "1",
    monitorType: "上下限監視",
    monitorName: "テスト３１",
    controlContent: "ー",
    priority: 1,
  },
  {
    id: "2",
    monitorType: "サイクル監視",
    monitorName: "テスト３１",
    controlContent: "ー",
    priority: 2,
  },
  {
    id: "3",
    monitorType: "サイクル監視",
    monitorName: "テスト３１",
    controlContent: "ー",
    priority: 3,
  },
  {
    id: "4",
    monitorType: "サイクル監視",
    monitorName: "テスト３１",
    controlContent: "ー",
    priority: 4,
  },
  {
    id: "5",
    monitorType: "スケジュール監視",
    monitorName: "テスト３１",
    controlContent: "ー",
    priority: 5,
  },
];

/**
 * Description: Main container for the Control Detail Screen (制御詳細画面).
 * Integrates custom hooks for data fetching and mutations.
 * Falls back to mock data when API is unavailable.
 * @returns {JSX.Element} - The rendered control detail screen.
 */
export const OPointControlDetail = () => {
  const { t } = useTranslation("control-detail");
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const pointId = searchParams.get("pid") ?? "";

  const detailQuery = useControlDetailQuery(pointId);
  const monitoringQuery = useControlMonitoringQuery(pointId);
  const settingsQuery = useControlSettingsQuery(pointId);

  const {
    deleteSetting,
    bulkDeleteSettings,
    isBulkDeleting,
    confirmPriority,
    isConfirmingPriority,
  } = useControlDetailMutations(pointId);

  const pointInfo = detailQuery.data ?? MOCK_POINT_INFO;
  const monitoringData =
    monitoringQuery.data.length > 0 ? monitoringQuery.data : MOCK_MONITORING_DATA;
  const settingsData = settingsQuery.data.length > 0 ? settingsQuery.data : MOCK_SETTING_DATA;

  const handleBackToList = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.POINT_CONTROL_LIST);
  };

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {/* Row 1: Info card + Monitoring table — stacked on mobile, side by side from tablet */}
      <div className="flex flex-col gap-4 md:flex-row md:gap-6">
        <div className="w-full md:w-[320px] md:shrink-0 lg:w-[380px]">
          <OPointControlDetailInfo pointInfo={pointInfo} />
        </div>
        <div className="min-w-0 flex-1">
          <OPointControlDetailMonitoring data={monitoringData} totalCount={9} currentCount={12} />
        </div>
      </div>

      {/* Row 2: Setting list table */}
      <div className="min-w-0 overflow-x-auto">
        <OPointControlDetailSettingTable
          data={settingsData}
          onDelete={deleteSetting}
          onBulkDelete={bulkDeleteSettings}
          onConfirmPriority={confirmPriority}
          isBulkDeleting={isBulkDeleting}
          isConfirmingPriority={isConfirmingPriority}
        />
      </div>

      {/* Footer: Back to list button */}
      <div className="flex justify-end">
        <Button variant="outline" onClick={handleBackToList}>
          {t("backToList")}
        </Button>
      </div>
    </div>
  );
};
