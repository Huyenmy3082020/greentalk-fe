import { getDaysInMonth } from "date-fns";
import React from "react";
import { useTranslation } from "react-i18next";

import type { DateRange } from "react-day-picker";

import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";

interface Props {
  updateYear: number;
  setUpdateYear?: (updateYear: number) => void;
  isSelectYear: boolean;
  yearOptions?: ASelectOption[];
  dateRange: DateRange | undefined;
  setDateRange: React.Dispatch<React.SetStateAction<DateRange | undefined>>;
}
export const OSurveillanceTermPeriodForm = ({
  updateYear,
  setUpdateYear,
  dateRange,
  yearOptions,
  isSelectYear,
  setDateRange,
}: Props) => {
  const { t } = useTranslation("surveillance-term");

  const monthOptions = React.useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));
  }, []);

  const startDayOptions = React.useMemo(() => {
    const month = dateRange?.from?.getMonth() ?? 0;
    const max = getDaysInMonth(new Date(updateYear, month, 1));
    return Array.from({ length: max }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));
  }, [updateYear, dateRange?.from]);

  const endDayOptions = React.useMemo(() => {
    const month = dateRange?.to?.getMonth() ?? 0;
    const max = getDaysInMonth(new Date(updateYear, month, 1));
    return Array.from({ length: max }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));
  }, [updateYear, dateRange?.to]);

  const rangeTime = React.useMemo(() => {
    const { from, to } = dateRange ?? {};
    return {
      startMM: from ? String(from.getMonth() + 1) : "",
      startDD: from ? String(from.getDate()) : "",
      endMM: to ? String(to.getMonth() + 1) : "",
      endDD: to ? String(to.getDate()) : "",
    };
  }, [dateRange]);

  const handleUpdateYearChange = (year: string) => {
    setUpdateYear?.(Number(year));
  };

  const handleStartMMChange = (month: string) => {
    setDateRange((prev) => {
      const day = prev?.from?.getDate() ?? 1;
      const maxDay = getDaysInMonth(new Date(updateYear, Number(month) - 1, 1));
      return {
        ...prev,
        from: new Date(updateYear, Number(month) - 1, Math.min(day, maxDay)),
      };
    });
  };

  const handleStartDDChange = (day: string) => {
    setDateRange((prev) => {
      const month = prev?.from?.getMonth() ?? 0;
      return { ...prev, from: new Date(updateYear, month, Number(day)) };
    });
  };

  const handleEndMMChange = (month: string) => {
    setDateRange((prev) => {
      const day = prev?.to?.getDate() ?? 1;
      const maxDay = getDaysInMonth(new Date(updateYear, Number(month) - 1, 1));
      return {
        from: prev?.from ?? new Date(),
        to: new Date(updateYear, Number(month) - 1, Math.min(day, maxDay)),
      };
    });
  };

  const handleEndDDChange = (day: string) => {
    setDateRange((prev) => {
      const month = prev?.to?.getMonth() ?? 0;
      return {
        from: prev?.from ?? new Date(),
        to: new Date(updateYear, month, Number(day)),
      };
    });
  };

  return (
    <div className="space-y-4">
      {isSelectYear && (
        <div>
          <Subtitle1>{t("field.targetYear")}</Subtitle1>
          <ASelect
            name="updateYY"
            id="updateYY"
            label={t("field.year")}
            placeholder={t("field.year")}
            options={yearOptions}
            value={updateYear}
            onChange={handleUpdateYearChange}
          />
        </div>
      )}
      <div className="space-y-1">
        <Subtitle1>{t("field.startDate")}</Subtitle1>
        <div className="flex items-center gap-4">
          <ASelect
            name="startMM"
            id="startMM"
            label={t("field.month")}
            placeholder={t("field.month")}
            options={monthOptions}
            value={rangeTime.startMM}
            onChange={handleStartMMChange}
          />
          <ASelect
            name="startDD"
            id="startDD"
            label={t("field.date")}
            placeholder={t("field.date")}
            options={startDayOptions}
            value={rangeTime.startDD}
            onChange={handleStartDDChange}
          />
        </div>
      </div>
      <div className="space-y-1">
        <Subtitle1>{t("field.endDate")}</Subtitle1>
        <div className="flex items-center gap-4">
          <ASelect
            name="endMM"
            id="endMM"
            label={t("field.month")}
            placeholder={t("field.month")}
            options={monthOptions}
            value={rangeTime.endMM}
            onChange={handleEndMMChange}
          />
          <ASelect
            name="endDD"
            id="endDD"
            label={t("field.date")}
            placeholder={t("field.date")}
            options={endDayOptions}
            value={rangeTime.endDD}
            onChange={handleEndDDChange}
          />
        </div>
      </div>
    </div>
  );
};
