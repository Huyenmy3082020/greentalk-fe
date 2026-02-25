import { Download } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";

import type { AlarmFilterQuery } from "@/types";

import { AButton, AButtonFilter } from "@/components/atoms/a-button";
import { ADatePicker } from "@/components/atoms/a-date-picker";
import { defaultAlarmFilter } from "@/components/organisms/o-alarm/o-alarm-filter-defaults";
import { handleError } from "@/lib/error-handler";
import { formatDateTime } from "@/lib/helpers";
import { useAlarmMutations } from "@/services/hooks";

interface OAlarmToolbarActionsProps {
  openFilter: boolean;
  onOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
  draftFilter: AlarmFilterQuery;
  onDraftFilterChange: React.Dispatch<React.SetStateAction<AlarmFilterQuery>>;
  onApply: (filter?: AlarmFilterQuery) => void;
}

export const OAlarmToolbarActions = ({
  openFilter,
  onOpenFilter,
  draftFilter,
  onDraftFilterChange,
  onApply,
}: OAlarmToolbarActionsProps) => {
  const { t } = useTranslation(["alarm", "common"]);

  // Initialize from draftFilter values
  const [startDate, setStartDate] = React.useState<Date | undefined>(
    draftFilter.fromAlertOutbreakTime
      ? new Date(draftFilter.fromAlertOutbreakTime)
      : new Date(defaultAlarmFilter.fromAlertOutbreakTime),
  );
  const [endDate, setEndDate] = React.useState<Date | undefined>(
    draftFilter.toAlertOutbreakTime
      ? new Date(draftFilter.toAlertOutbreakTime)
      : new Date(defaultAlarmFilter.toAlertOutbreakTime),
  );

  // Sync local date states when draftFilter changes externally
  React.useEffect(() => {
    setStartDate(
      draftFilter.fromAlertOutbreakTime
        ? new Date(draftFilter.fromAlertOutbreakTime)
        : new Date(defaultAlarmFilter.fromAlertOutbreakTime),
    );
    setEndDate(
      draftFilter.toAlertOutbreakTime
        ? new Date(draftFilter.toAlertOutbreakTime)
        : new Date(defaultAlarmFilter.toAlertOutbreakTime),
    );
  }, [draftFilter.fromAlertOutbreakTime, draftFilter.toAlertOutbreakTime]);

  // Normalize start date to 00:00:00
  const handleStartDateSelect = (date: Date | undefined) => {
    if (date) {
      date.setHours(0, 0, 0, 0);
    }
    setStartDate(date);
  };

  // Normalize end date to 23:59:59
  const handleEndDateSelect = (date: Date | undefined) => {
    if (date) {
      date.setHours(23, 59, 59, 999);
    }
    setEndDate(date);
  };

  const handleSearch = () => {
    // Create the updated filter with date values
    const updatedFilter = {
      ...draftFilter,
      fromAlertOutbreakTime: startDate ? formatDateTime(startDate, "DISPLAY_WITH_TIME") : "",
      toAlertOutbreakTime: endDate ? formatDateTime(endDate, "DISPLAY_WITH_TIME") : "",
    };
    // Update draftFilter and apply with the updated values
    onDraftFilterChange(updatedFilter);
    onApply(updatedFilter);
  };

  const { downloadAlarm, isLoadingDownload } = useAlarmMutations();

  const handleDownload = async () => {
    try {
      const downloadFilter = {
        ...draftFilter,
        groupId: draftFilter.groupId === 0 ? null : draftFilter.groupId,
        fromAlertOutbreakTime: startDate ? formatDateTime(startDate, "API_WITH_TIME") : "",
        toAlertOutbreakTime: endDate ? formatDateTime(endDate, "API_WITH_TIME") : "",
      };
      const blob = await downloadAlarm(downloadFilter);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `alarm_history_${formatDateTime(new Date(), "TIMESTAMP")}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
    } catch (error) {
      handleError(error);
    }
  };

  // Disable future dates - only allow up to today
  const today = new Date();
  today.setHours(23, 59, 59, 999); // End of today

  return (
    <div className="flex w-full flex-col md:flex-row items-start md:items-end gap-4 p-1">
      <div className="flex w-full flex-1 md:items-end items-start gap-2 md:flex-row flex-col">
        <div className="flex items-end gap-2 flex-col sm:flex-row w-full md:w-auto">
          <ADatePicker
            label={t("startDate")}
            selected={startDate}
            onSelect={handleStartDateSelect}
            disabledDay={{ after: endDate ?? today }}
            calendarProps={{ toMonth: today }}
            className="w-full sm:w-[165px] lg:w-[200px]"
            dateFormat="DISPLAY_WITH_WEEKDAY"
          />
          <span className="hidden sm:flex w-8 h-10 items-center justify-center text-gray-400 text-base leading-5">
            ～
          </span>
          <ADatePicker
            label={t("endDate")}
            selected={endDate}
            onSelect={handleEndDateSelect}
            disabledDay={{ before: startDate, after: today }}
            calendarProps={{ toMonth: today }}
            className="w-full sm:w-[165px] lg:w-[200px]"
            dateFormat="DISPLAY_WITH_WEEKDAY"
          />
        </div>
        <AButton className="w-full sm:w-auto md:flex-none" onClick={handleSearch}>
          {t("search")}
        </AButton>
      </div>

      <div className="flex w-full md:w-auto md:ml-auto items-center gap-2">
        <AButtonFilter open={openFilter} onClick={() => onOpenFilter((prev) => !prev)} />
        <AButton
          loading={isLoadingDownload}
          onClick={handleDownload}
          iconLeft={<Download className="size-4" />}
        >
          {t("export")}
        </AButton>
      </div>
    </div>
  );
};
