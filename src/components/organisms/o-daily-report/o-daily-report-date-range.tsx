import { useTranslation } from "react-i18next";

import type { DailyReportExportValue } from "@/types";

import { ADatePicker } from "@/components/atoms/a-date-picker/a-date-picker";

interface ODailyReportDateRangeProps {
  value: DailyReportExportValue;
  onChange: React.Dispatch<React.SetStateAction<DailyReportExportValue>>;
  today: Date;
}

export const ODailyReportDateRange = ({ value, onChange, today }: ODailyReportDateRangeProps) => {
  const { t } = useTranslation("daily-report");

  const handleStartDateSelect = (date?: Date) => {
    if (date) {
      date.setHours(0, 0, 0, 0);
    }
    onChange((prev) => ({
      ...prev,
      dateFrom: date,
    }));
  };

  const handleEndDateSelect = (date?: Date) => {
    if (date) {
      date.setHours(0, 0, 0, 0);
    }
    onChange((prev) => ({
      ...prev,
      dateTo: date,
    }));
  };

  return (
    <div className="flex max-sm:w-full  gap-2 items-end ">
      <ADatePicker
        label={t("startDate")}
        selected={value.dateFrom}
        onSelect={handleStartDateSelect}
        disabledDay={{ after: value.dateTo ?? today }}
        calendarProps={{ toMonth: today }}
        classNames={{ wrapper: "flex-1 min-w-0", label: "bg-card" }}
        className="w-full sm:w-[165px] lg:w-[230px] h-[44px] bg-white"
        dateFormat="DISPLAY_WITH_WEEKDAY"
      />

      <span className="flex h-9 text-gray-400 w-6 items-center justify-center ">～</span>

      <ADatePicker
        label={t("endDate")}
        selected={value.dateTo}
        onSelect={handleEndDateSelect}
        disabledDay={{
          before: value.dateFrom ?? undefined,
          after: today,
        }}
        calendarProps={{ toMonth: today }}
        classNames={{ wrapper: "flex-1 min-w-0", label: "bg-card" }}
        className="w-full sm:w-[165px] lg:w-[230px] h-[44px] bg-white"
        dateFormat="DISPLAY_WITH_WEEKDAY"
      />
    </div>
  );
};
