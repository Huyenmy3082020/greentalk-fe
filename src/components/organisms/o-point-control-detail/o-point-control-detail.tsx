import React from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useSearchParams } from "react-router";

import { OPointControlDetailInfo } from "./o-point-control-detail-info";
import { OPointControlDetailMonitoring } from "./o-point-control-detail-monitoring";
import { OPointControlDetailSettingTable } from "./o-point-control-detail-setting-table";

import type { MInfoCardRow } from "@/components/molecules/m-info-card";

import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/configs";
import { EMPTY_DATA } from "@/lib/constants";
import {
  useControlDetailMutations,
  useControlDetailQuery,
  useControlMonitoringQuery,
} from "@/services/hooks";

export interface ISelectPointControlSetting {
  controlPointId: string;
  controlPointIdBase: number;
  surveillanceType: number;
  periodGroupId: number;
}

/**
 * Description: Main container for the Control Detail Screen (制御詳細画面).
 * Integrates custom hooks for data fetching and mutations.
 * Falls back to mock data when API is unavailable.
 * @returns {JSX.Element} - The rendered control detail screen.
 */
export const OPointControlDetail = () => {
  const { t } = useTranslation("control-detail");
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const pointId = searchParams.get("pid") ?? "";

  // const settingsQuery = useControlSettingsQuery(pointId);
  const detailQuery = useControlDetailQuery(pointId);

  const [selectPointControlSetting, setSelectPointControlSetting] =
    React.useState<ISelectPointControlSetting>({
      controlPointId: "",
      controlPointIdBase: 0,
      surveillanceType: 0,
      periodGroupId: 0,
    });

  React.useEffect(() => {
    if (
      detailQuery.data?.controlDetailResponseList?.length &&
      !selectPointControlSetting.controlPointId
    ) {
      const firstItem = detailQuery.data.controlDetailResponseList[0];
      setSelectPointControlSetting({
        controlPointId: firstItem.controlPointId,
        controlPointIdBase: firstItem.controlPointIdBase,
        surveillanceType: firstItem.surveillanceType,
        periodGroupId: Number(firstItem.periodGroupId),
      });
    }
  }, [detailQuery.data, selectPointControlSetting.controlPointId]);

  const monitoringQuery = useControlMonitoringQuery(
    selectPointControlSetting.controlPointIdBase,
    selectPointControlSetting.surveillanceType,
    selectPointControlSetting.periodGroupId,
    i18n,
  );

  const { deleteItemControls, isDeletingItemControls, confirmPriority, isConfirmingPriority } =
    useControlDetailMutations(pointId);

  const handleDeleteSetting = (periodGroupId: number) => {
    deleteItemControls({
      controlPointId: Number(pointId),
      periodGroupIds: [periodGroupId],
    });
  };

  const handleBulkDeleteSettings = (periodGroupIds: number[]) => {
    deleteItemControls({
      controlPointId: Number(pointId),
      periodGroupIds,
    });
  };

  const pointInfo = detailQuery.data;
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
        <div className="min-w-0 flex-1 overflow-hidden">
          <OPointControlDetailMonitoring
            data={monitoringQuery.data}
            isLoading={monitoringQuery.isLoading}
            totalCount={9}
            currentCount={12}
          />
        </div>
      </div>

      {/* Row 2: Setting list table */}
      <div className="min-w-0 overflow-x-auto">
        <OPointControlDetailSettingTable
          data={pointInfo?.controlDetailResponseList ?? []}
          pointId={pointInfo?.pointId ?? NaN}
          onDelete={handleDeleteSetting}
          onBulkDelete={handleBulkDeleteSettings}
          onConfirmPriority={confirmPriority}
          isDeleting={isDeletingItemControls}
          isConfirmingPriority={isConfirmingPriority}
          isLoading={detailQuery.isLoading}
          selectPointControlSetting={selectPointControlSetting}
          setSelectPointControlSetting={setSelectPointControlSetting}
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
