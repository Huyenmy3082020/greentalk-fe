import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";

import { OPointControlDetailInfo } from "./o-point-control-detail-info";
import { OPointControlDetailSettingTable } from "./o-point-control-detail-setting-table";

import type { MInfoCardRow } from "@/components/molecules/m-info-card";
import type { ControlDetailPoint } from "@/types";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/configs";
import { EMPTY_DATA } from "@/lib/constants";
import { useControlDetailMutations, useControlDetailQuery } from "@/services/hooks";

/**
 * Description: Mock data for the control detail screen.
 * Will be replaced with API data when endpoints are available.
 */
const MOCK_POINT_INFO: ControlDetailPoint = {
  // pointId: "1",
  // pointName: "テストDo2",
  // device: "リモートI/O（Do16点） (R7E-DC16A)",
  // measureType: "Do ()",

  pointId: 13,
  pointType: "Do ()",
  pointName: "テストDo",
  deviceProductName: "リモートI/O（Do16点） (R7E-DC16A)",
  deviceModelNumber: "123",
  unitName: "",
  controlDetailResponseList: [
    {
      surveillanceType: "スケジュール監視",
      surveillanceName: "sadsadwq",
      controlValue: "―",
      controlFlag: false,
      periodGroupId: "12",
      controlPointId: "13",
      authorityFlag: "1",
      controlPointIdBase: 13,
    },
  ],
};

// const MOCK_MONITORING_DATA: ControlMonitoringRow[] = [
//   {
//     id: "1",
//     timeRange: "00-00 ～ 24-00",
//     upperOccurrence: "ON",
//     upperRecovery: "ー",
//     lowerOccurrence: "ー",
//     lowerRecovery: "ー",
//   },
//   {
//     id: "2",
//     timeRange: "00-00 ～ 24-00",
//     upperOccurrence: "ON",
//     upperRecovery: "ー",
//     lowerOccurrence: "ー",
//     lowerRecovery: "ー",
//   },
//   {
//     id: "3",
//     timeRange: "00-00 ～ 24-00",
//     upperOccurrence: "ON",
//     upperRecovery: "ー",
//     lowerOccurrence: "ー",
//     lowerRecovery: "ー",
//   },
// ];

// const MOCK_SETTING_DATA: ControlSettingRow[] = [
//   {
//     id: "1",
//     monitorType: "1",
//     monitorName: "テスト３１",
//     controlContent: "ー",
//     priority: 1,
//   },
//   {
//     id: "2",
//     monitorType: "2",
//     monitorName: "テスト３2",
//     controlContent: "ー",
//     priority: 2,
//   },
//   {
//     id: "3",
//     monitorType: "3",
//     monitorName: "テスト３3",
//     controlContent: "ー",
//     priority: 3,
//   },
//   {
//     id: "4",
//     monitorType: "4",
//     monitorName: "テスト３4",
//     controlContent: "ー",
//     priority: 4,
//   },
//   {
//     id: "5",
//     monitorType: "5",
//     monitorName: "テスト３5",
//     controlContent: "ー",
//     priority: 5,
//   },
// ];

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
  // const monitoringQuery = useControlMonitoringQuery(pointId);
  // const settingsQuery = useControlSettingsQuery(pointId);

  const {
    deleteSetting,
    bulkDeleteSettings,
    isBulkDeleting,
    confirmPriority,
    isConfirmingPriority,
  } = useControlDetailMutations(pointId);

  const pointInfo = detailQuery.data ?? MOCK_POINT_INFO;
  // const monitoringData =
  // monitoringQuery.data.length > 0 ? monitoringQuery.data : MOCK_MONITORING_DATA;
  // const settingsData = settingsQuery.data.length > 0 ? settingsQuery.data : MOCK_SETTING_DATA;

  const rows: MInfoCardRow[] = [
    { label: t("pointInfo.id"), value: pointInfo?.pointId.toString() || EMPTY_DATA },
    { label: t("pointInfo.name"), value: pointInfo?.pointName || EMPTY_DATA },
    { label: t("pointInfo.device"), value: pointInfo?.deviceProductName || EMPTY_DATA },
    { label: t("pointInfo.measureType"), value: pointInfo?.pointType || EMPTY_DATA },
  ];

  const handleBackToList = () => {
    navigate(ROUTES.DASHBOARD.UTILITY.POINT_CONTROL_LIST);
  };

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {/* Row 1: Info card + Monitoring table — stacked on mobile, side by side from tablet */}
      <div className="flex flex-col gap-4 md:flex-row md:gap-6">
        <div className="w-full md:w-[320px] md:shrink-0 lg:w-[42%]">
          <OPointControlDetailInfo rows={rows} title={t("pointInfo.title")} />
        </div>
        {/* <div className="min-w-0 flex-1">
          <OPointControlDetailMonitoring data={pointInfo.controlDetailResponseList} totalCount={9} currentCount={12} />
        </div> */}
      </div>

      {/* Row 2: Setting list table */}
      <div className="min-w-0 overflow-x-auto">
        <OPointControlDetailSettingTable
          data={pointInfo.controlDetailResponseList}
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
