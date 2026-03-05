import React from "react";
import { useTranslation } from "react-i18next";

import { ASelect } from "@/components/atoms/a-select/a-select";
import { MPointSelectPopup } from "@/components/molecules/m-popup/m-point-select-popup/m-point-select-popup";
import { MTimePeriodSelector } from "@/components/molecules/m-time-period-selector";
import { Card, CardContent } from "@/components/ui/card";
import { MAX_SELECTED_POINTS_MANAGEMENT } from "@/lib/constants";
import {
  MGHistoryPeriod,
  MGHistorySyncMode,
  type MGHistoryPeriodType,
  type MGHistorySyncModeType,
} from "@/types";

interface Props {
  syncMode: MGHistorySyncModeType;
  period: MGHistoryPeriodType;
  onChangePeriod?: (period: MGHistoryPeriodType) => void;
  onChangeSyncMode?: (syncMode: MGHistorySyncModeType) => void;
}
export const OManagementGraphHistoryHeader = ({
  syncMode,
  period,
  onChangePeriod,
  onChangeSyncMode,
}: Props) => {
  const { t } = useTranslation("management-graph");
  const [open, setOpen] = React.useState<boolean>(false);

  const displayPeriods = React.useMemo(
    () => [
      { key: MGHistoryPeriod.TIME, label: t("time") },
      { key: MGHistoryPeriod.DAY, label: t("day") },
      { key: MGHistoryPeriod.MONTH, label: t("month") },
    ],
    [t],
  );

  const syncOptions = React.useMemo(
    () => [
      { value: MGHistorySyncMode.SYNC, label: t("sync") },
      { value: MGHistorySyncMode.UNSYNC, label: t("unsync") },
    ],
    [t],
  );
  return (
    <Card className="py-4 border-0">
      <CardContent className="px-4">
        <div className="h-full flex flex-col gap-4  justify-between md:flex-row items-center max-md:items-start">
          <MPointSelectPopup
            open={open}
            onOpenChange={setOpen}
            maxPointSelected={MAX_SELECTED_POINTS_MANAGEMENT}
            isSelectDate
            isCheckUnit={false}
          />
          <MTimePeriodSelector<MGHistoryPeriodType>
            label={t("displayType")}
            period={period}
            onPeriodChange={onChangePeriod}
            periods={displayPeriods}
          />
          <div className="w-[270px]">
            <ASelect
              label={t("periodSelect")}
              options={syncOptions}
              value={syncMode}
              onChange={(value) => onChangeSyncMode?.(value as typeof syncMode)}
              className="bg-white"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
