import React from "react";
import { useTranslation } from "react-i18next";

import { ASelect } from "@/components/atoms/a-select";
import { MPointSelectPopup } from "@/components/molecules/m-popup/m-point-select-popup";
import { MTimePeriodSelector } from "@/components/molecules/m-time-period-selector";
import { Card, CardContent } from "@/components/ui/card";
import { MAX_SELECTED_POINTS_MANAGEMENT } from "@/lib/constants";
import { MGPeriod, MGSyncMode, type MGPeriodType, type MGSyncModeType } from "@/types";

interface Props {
  syncMode: MGSyncModeType;
  period: MGPeriodType;
  onChangePeriod?: (period: MGPeriodType) => void;
  onChangeSyncMode?: (syncMode: MGSyncModeType) => void;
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
    <Card className="py-4 border-0">
      <CardContent className="px-4">
        <div className="h-full flex flex-col gap-4  justify-between md:flex-row items-center max-sm:items-start">
          <MPointSelectPopup
            open={open}
            onOpenChange={setOpen}
            maxPointSelected={MAX_SELECTED_POINTS_MANAGEMENT}
            isSelectDate
            isCheckUnit={false}
          />
          <MTimePeriodSelector<MGPeriodType>
            label={t("displayType")}
            period={period}
            onPeriodChange={onChangePeriod}
            periods={displayPeriods}
          />
          <div className="w-full lg:w-[270px]">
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
