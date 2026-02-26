import React from "react";
import { useTranslation } from "react-i18next";

import { AButton } from "@/components/atoms/a-button";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ASelect } from "@/components/atoms/a-select";
import { MPointSelectPopup } from "@/components/molecules/m-popup/m-point-select-popup";
import { MTimePeriodSelector } from "@/components/molecules/m-time-period-selector";
import { Card, CardContent } from "@/components/ui/card";
import { MAX_SELECTED_POINTS_MANAGEMENT } from "@/lib/constants";
import {
  MGPeriod,
  MGRealTimeView,
  MGSyncMode,
  type MGPeriodType,
  type MGRealTimeViewType,
  type MGSyncModeType,
} from "@/types";

type GroupOption = {
  value: string;
  label: string;
};

interface Props {
  view: MGRealTimeViewType;
  groupId?: string;
  groupOptions: GroupOption[];
  isLoadingGroups: boolean;
  period: MGPeriodType;
  syncMode: MGSyncModeType;
  onChangeView: (view: MGRealTimeViewType) => void;
  onSelectPointView: () => void;
  onChangeGroupId: (groupId?: string) => void;
  onUpdateGroup: () => void;
  onChangePeriod: (period: MGPeriodType) => void;
  onChangeSyncMode: (syncMode: MGSyncModeType) => void;
}

export const OManagementGraphRealtimeHeader = ({
  view,
  groupId,
  groupOptions,
  isLoadingGroups,
  period,
  syncMode,
  onChangeView,
  onSelectPointView,
  onChangeGroupId,
  onUpdateGroup,
  onChangePeriod,
  onChangeSyncMode,
}: Props) => {
  const { t } = useTranslation("management-graph");

  const displayPeriods = React.useMemo(
    () => [
      { key: MGPeriod.TIME, label: t("time") },
      { key: MGPeriod.DAY, label: t("day") },
      { key: MGPeriod.MONTH, label: t("month") },
    ],
    [t],
  );

  const syncOptions = React.useMemo(
    () => [
      { value: MGSyncMode.SYNC, label: t("sync") },
      { value: MGSyncMode.UNSYNC, label: t("unsync") },
    ],
    [t],
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card className="border-0 py-4">
        <CardContent className="px-4">
          <ARadioGroup
            value={view}
            onValueChange={(value) => onChangeView(value as MGRealTimeViewType)}
            items={[
              {
                id: MGRealTimeView.POINT,
                value: MGRealTimeView.POINT,
                renderItem: () => (
                  <MPointSelectPopup
                    maxPointSelected={MAX_SELECTED_POINTS_MANAGEMENT}
                    onSelected={onSelectPointView}
                  />
                ),
              },
              {
                id: MGRealTimeView.GROUP,
                value: MGRealTimeView.GROUP,
                renderItem: () => (
                  <div className="flex-1 flex items-end gap-4">
                    <ASelect
                      label={t("pointGroup")}
                      placeholder={t("pointGroup")}
                      options={groupOptions}
                      value={groupId}
                      onChange={(value) => onChangeGroupId(value ? String(value) : undefined)}
                      disabled={isLoadingGroups}
                      className="bg-white"
                    />
                    <AButton onClick={onUpdateGroup}>
                      {t("button.update", { ns: "common" })}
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
        <CardContent className="px-4 flex flex-col gap-4">
          <MTimePeriodSelector<MGPeriodType>
            label={t("displayType")}
            period={period}
            onPeriodChange={onChangePeriod}
            periods={displayPeriods}
          />
          <ASelect
            label={t("periodSelect")}
            options={syncOptions}
            value={syncMode}
            onChange={(value) => onChangeSyncMode(value as MGSyncModeType)}
          />
        </CardContent>
      </Card>
    </div>
  );
};
