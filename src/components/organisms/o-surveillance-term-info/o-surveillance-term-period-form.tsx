import { getDaysInMonth } from "date-fns";
import React from "react";
import { useTranslation } from "react-i18next";

import type { PeriodFormValues } from "@/types";

import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { Subtitle1 } from "@/components/atoms/a-typography";

interface Props {
  updateYear: number;
  value: PeriodFormValues;
  isSelectYear: boolean;
  yearOptions?: ASelectOption[];
  setUpdateYear?: (updateYear: number) => void;
  onChange: (value: PeriodFormValues) => void;
}
export const OSurveillanceTermPeriodForm = ({
  updateYear,
  setUpdateYear,
  yearOptions,
  isSelectYear,
  value,
  onChange,
}: Props) => {
  const { t } = useTranslation("surveillance-term");

  const monthOptions = React.useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));
  }, []);

  const startDayOptions = React.useMemo(() => {
    const max = getDaysInMonth(new Date(updateYear, Number(value.startMM || 1) - 1, 1));
    return Array.from({ length: max }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));
  }, [updateYear, value.startMM]);

  const endDayOptions = React.useMemo(() => {
    const max = getDaysInMonth(new Date(updateYear, Number(value.endMM || 1) - 1, 1));
    return Array.from({ length: max }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));
  }, [updateYear, value.endMM]);

  const handleUpdateYearChange = (year: string) => {
    setUpdateYear?.(Number(year));
  };

  const handleStartMMChange = (month: string) => {
    const maxDay = getDaysInMonth(new Date(updateYear, Number(month) - 1, 1));
    onChange({
      ...value,
      startMM: month,
      startDD: String(Math.min(Number(value.startDD || 1), maxDay)),
    });
  };

  const handleStartDDChange = (day: string) => {
    onChange({ ...value, startDD: day });
  };

  const handleEndMMChange = (month: string) => {
    const maxDay = getDaysInMonth(new Date(updateYear, Number(month) - 1, 1));
    onChange({
      ...value,
      endMM: month,
      endDD: String(Math.min(Number(value.endDD || 1), maxDay)),
    });
  };

  const handleEndDDChange = (day: string) => {
    onChange({ ...value, endDD: day });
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
            value={value.startMM}
            onChange={handleStartMMChange}
          />
          <ASelect
            name="startDD"
            id="startDD"
            label={t("field.date")}
            placeholder={t("field.date")}
            options={startDayOptions}
            value={value.startDD}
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
            value={value.endMM}
            onChange={handleEndMMChange}
          />
          <ASelect
            name="endDD"
            id="endDD"
            label={t("field.date")}
            placeholder={t("field.date")}
            options={endDayOptions}
            value={value.endDD}
            onChange={handleEndDDChange}
          />
        </div>
      </div>
    </div>
  );
};
