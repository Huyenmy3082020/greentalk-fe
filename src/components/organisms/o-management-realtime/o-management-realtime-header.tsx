import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { AButton } from "@/components/atoms/a-button";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { MPointSelectPopup } from "@/components/molecules/m-popup/m-point-select-popup/m-point-select-popup";
import { MTimePeriodSelector } from "@/components/molecules/m-time-period-selector";
import { Card, CardContent } from "@/components/ui/card";
import { MAX_SELECTED_POINTS_MANAGEMENT } from "@/lib/constants";
import { useManagementGroupInfoQuery } from "@/services/hooks";
import { useMGRealTimeStore } from "@/stores";
import {
  MGRealTimePeriod,
  MGRealTimeView,
  MGRealTimeSyncMode,
  type MGRealTimePeriodType,
  type MGRealTimeViewType,
  type MGRealTimeSyncModeType,
  type MGRealTimeZoomOption,
} from "@/types";

interface Props {
  isLoading?: boolean;
  isRefetching?: boolean;
  onRefetchRealTime: () => void;
  zoomOptions: MGRealTimeZoomOption[];
}
export const OManagementRealtimeHeader = ({
  isLoading,
  isRefetching,
  zoomOptions,
  onRefetchRealTime,
}: Props) => {
  const { t } = useTranslation("management-graph");

  const [open, setOpen] = React.useState<boolean>(false);
  const {
    data: groups,
    isLoading: isLoadingGroupInfo,
    refetch: onRefetchGroupInfo,
  } = useManagementGroupInfoQuery();

  const {
    view,
    period,
    groupId,
    syncMode,
    setView,
    setGroupId,
    setPeriod,
    setSyncMode,
    setZoomKey,
  } = useMGRealTimeStore(
    useShallow((state) => ({
      view: state.view,
      period: state.period,
      groupId: state.groupId,
      syncMode: state.syncMode,
      setView: state.setView,
      setGroupId: state.setGroupId,
      setPeriod: state.setPeriod,
      setSyncMode: state.setSyncMode,
      setZoomKey: state.setZoomKey,
    })),
  );

  const displayPeriods = React.useMemo(
    () => [
      { key: MGRealTimePeriod.TIME, label: t("time") },
      { key: MGRealTimePeriod.DAY, label: t("day") },
      { key: MGRealTimePeriod.MONTH, label: t("month") },
    ],
    [t],
  );

  const syncOptions = React.useMemo(
    () => [
      { value: MGRealTimeSyncMode.SYNC, label: t("sync") },
      { value: MGRealTimeSyncMode.UNSYNC, label: t("unsync") },
    ],
    [t],
  );

  const groupOptions = React.useMemo(() => {
    if (!groups || groups.length === 0) return [];
    return groups.map((group) => ({
      value: String(group.groupId ?? ""),
      label: group.groupName ?? "",
    }));
  }, [groups]);

  const handleUpdateData = () => {
    onRefetchGroupInfo();
    onRefetchRealTime();
  };

  const handleChangeGroupId = (value?: string) => {
    setGroupId(value);
    setView(MGRealTimeView.GROUP);
  };

  const handlePeriodChange = (value: MGRealTimePeriodType) => {
    setPeriod(value);
    if (zoomOptions[0]) {
      setZoomKey(zoomOptions[0].key);
    }
  };

  React.useEffect(() => {
    if (groupOptions[0]) setGroupId(groupOptions[0].value);
  }, [groupOptions, setGroupId]);

  return (
    <div className="grid grid-cols-1 @4xl:grid-cols-2 gap-4">
      <Card className="border-0 py-4">
        <CardContent className="px-4">
          <ARadioGroup
            value={view}
            onValueChange={(value) => setView(value as MGRealTimeViewType)}
            items={[
              {
                id: MGRealTimeView.POINT,
                value: MGRealTimeView.POINT,
                renderItem: () => (
                  <MPointSelectPopup
                    isFavorite
                    open={open}
                    sortType="number"
                    onOpenChange={setOpen}
                    maxPointSelected={MAX_SELECTED_POINTS_MANAGEMENT}
                    disabled={isLoading || isRefetching || isLoadingGroupInfo}
                    onSelected={() => setView(MGRealTimeView.POINT)}
                  />
                ),
              },
              {
                id: MGRealTimeView.GROUP,
                value: MGRealTimeView.GROUP,
                disabled: groupOptions.length === 0,
                renderItem: () => (
                  <div className="flex-1 flex items-end gap-4">
                    <ASelect
                      label={t("pointGroup")}
                      placeholder={t("pointGroup")}
                      options={groupOptions}
                      value={groupId}
                      onChange={(value: string) => handleChangeGroupId(value)}
                      disabled={isLoading || isRefetching || isLoadingGroupInfo}
                      className="bg-white"
                    />
                    <AButton
                      onClick={handleUpdateData}
                      disabled={isLoading || isRefetching || isLoadingGroupInfo}
                    >
                      {t("button.register", { ns: "common" })}
                    </AButton>
                  </div>
                ),
              },
            ]}
            classNames={{
              item: "gap-4",
            }}
          />
        </CardContent>
      </Card>

      <Card className="border-0 py-4">
        <CardContent className="px-4 flex flex-row @4xl:flex-col gap-4">
          <MTimePeriodSelector<MGRealTimePeriodType>
            label={t("displayType")}
            period={period}
            onPeriodChange={handlePeriodChange}
            periods={displayPeriods}
          />
          <ASelect
            label={t("periodSelect")}
            options={syncOptions}
            value={syncMode}
            onChange={(value) => setSyncMode(value as MGRealTimeSyncModeType)}
            classNames={{
              wrapper: "flex-1",
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
};
