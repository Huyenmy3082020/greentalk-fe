import { Download } from "lucide-react";
import * as React from "react";
import { useTranslation } from "react-i18next";

import type { AlarmFilterQuery } from "@/types";

import { AButton, AButtonFilter } from "@/components/atoms/a-button";
import { ADatePicker } from "@/components/atoms/a-date-picker";
import { DEFAULT_ALARM_FILTER } from "@/components/organisms/o-alarm/o-alarm-filter-defaults";
import { DATE_FORMATS } from "@/lib/configs";
import { handleError } from "@/lib/error-handler";
import { formatDateTime, formatDateWithWeekday } from "@/lib/format";
import { useAlarmMutations } from "@/services/hooks";

interface OAlarmToolbarActionsProps {
  openFilter: boolean;
  onOpenFilter: React.Dispatch<React.SetStateAction<boolean>>;
  filter: AlarmFilterQuery;
  onFilterChange: (filter: Partial<AlarmFilterQuery>) => void;
}

export const OAlarmToolbarActions = ({
  openFilter,
  onOpenFilter,
  filter,
  onFilterChange,
}: OAlarmToolbarActionsProps) => {
  const { t } = useTranslation(["alarm", "common"]);

  // Initialize from default filter values
  const [startDate, setStartDate] = React.useState<Date | undefined>(
    filter.fromAlertOutbreakTime
      ? new Date(filter.fromAlertOutbreakTime)
      : new Date(DEFAULT_ALARM_FILTER.fromAlertOutbreakTime),
  );
  const [endDate, setEndDate] = React.useState<Date | undefined>(
    filter.toAlertOutbreakTime
      ? new Date(filter.toAlertOutbreakTime)
      : new Date(DEFAULT_ALARM_FILTER.toAlertOutbreakTime),
  );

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
    onFilterChange({
      fromAlertOutbreakTime: startDate
        ? formatDateTime(startDate, DATE_FORMATS.DISPLAY_WITH_TIME)
        : "",
      toAlertOutbreakTime: endDate ? formatDateTime(endDate, DATE_FORMATS.DISPLAY_WITH_TIME) : "",
    });
  };

  const { downloadAlarm, isLoadingDownload } = useAlarmMutations();

  const handleDownload = async () => {
    try {
      const downloadFilter = {
        ...filter,
        groupId: filter.groupId === 0 ? null : filter.groupId,
        fromAlertOutbreakTime: startDate
          ? formatDateTime(startDate, DATE_FORMATS.API_WITH_TIME)
          : "",
        toAlertOutbreakTime: endDate ? formatDateTime(endDate, DATE_FORMATS.API_WITH_TIME) : "",
      };
      const blob = await downloadAlarm(downloadFilter);
      const url = window.URL.createObjectURL(new Blob([blob]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute(
        "download",
        `alarm_history_${formatDateTime(new Date(), "yyyyMMddHHmmss")}.csv`,
      );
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
    <div className="flex w-full items-start md:items-end gap-4 p-1 md:flex-row flex-col">
      <div className="flex w-full flex-1 md:items-end items-start gap-2 md:flex-row flex-col">
        <div className="flex items-end gap-2 sm:flex-row flex-col w-full md:w-auto">
          <ADatePicker
            label={t("startDate")}
            selected={startDate}
            onSelect={handleStartDateSelect}
            disabled={{ after: endDate ?? today }}
            calendarProps={{ toMonth: today }}
            className="sm:w-[232px] w-full"
            displayFormat={(date) => formatDateWithWeekday(date, t)}
          />
          <span className="w-4 h-10 md:flex items-center justify-center text-gray-400 text-base leading-5 hidden">
            ～
          </span>
          <ADatePicker
            label={t("endDate")}
            selected={endDate}
            onSelect={handleEndDateSelect}
            disabled={{ before: startDate, after: today }}
            calendarProps={{ toMonth: today }}
            className="sm:w-[232px] w-full"
            displayFormat={(date) => formatDateWithWeekday(date, t)}
          />
        </div>
        <AButton className="flex-1 md:flex-none" onClick={handleSearch}>
          {t("search")}
        </AButton>
      </div>

      <div className="ml-auto flex items-center gap-2">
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
