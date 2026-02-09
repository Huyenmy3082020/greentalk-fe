import { Timer } from "lucide-react";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";

import { dateSection, getDefaultComparisonDates } from "./actual-chart.helper";
import { CustomRadio } from "./custom-radio";

import { ADatePicker } from "@/components/atoms/a-date-picker";
import { ADialog } from "@/components/atoms/a-dialog";
import { ASelect, type ASelectOption } from "@/components/atoms/a-select";
import { ASwitch } from "@/components/atoms/a-switch";
import { H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Separator } from "@/components/ui/separator";
import { EMPTY_DATA } from "@/lib/configs";
import { formatDateTime } from "@/lib/helpers";
import { ComparisonDate, type ODActualComparisonDate } from "@/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelection: (dates: string[]) => void;
}
export const ActualChartComparisonDates = ({ open, onOpenChange, onSelection }: Props) => {
  const { t } = useTranslation("official-demand");

  const [comparisonDates, setComparisonDates] = useState<ODActualComparisonDate[]>(
    getDefaultComparisonDates(),
  );

  const dateOption: ASelectOption[] = React.useMemo(() => {
    const today = new Date();
    return dateSection.map((date) => {
      if (date?.calc) {
        const currentDate = date?.calc(today);
        return {
          value: formatDateTime(currentDate, "DISPLAY_WITH_TIME"),
          label: t(`${date.label}`, { date: formatDateTime(currentDate) }),
        };
      } else {
        return {
          value: EMPTY_DATA,
          label: t(`${date.label}`),
        };
      }
    });
  }, [t]);

  const updateComparisonDate = (id: string, updates: Partial<ODActualComparisonDate>) => {
    setComparisonDates((dates) =>
      dates.map((date) => (date.id === id ? { ...date, ...updates } : date)),
    );
  };

  const handleSubmit = () => {
    const dates: string[] = [];
    comparisonDates.forEach((date) => {
      if (date.type === ComparisonDate.SECTION && date.dateSection !== EMPTY_DATA)
        dates.push(date.dateSection);
      if (date.type === ComparisonDate.SPECIFIED)
        dates.push(formatDateTime(date.dateSpecified, "DISPLAY_WITH_TIME"));
      return;
    });
    onSelection(dates);
    onOpenChange(false);
  };

  return (
    <ADialog
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={handleSubmit}
      onCancel={() => onOpenChange(false)}
      confirmText={t("comparison.confirm")}
      className="max-h-[90vh] overflow-y-auto p-6 w-[calc(100%-32px)] sm:max-w-4xl gap-4"
      header={
        <div className="flex items-center justify-between">
          <H6>{t("comparison.title")}</H6>
          <div className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-[#9ca3af]" />
            <Subtitle1>{t("comparison.today", { date: formatDateTime(new Date()) })}</Subtitle1>
          </div>
        </div>
      }
    >
      <div className="space-y-2">
        {comparisonDates.map((date, index, array) => {
          const hasEmptySectionBefore = (currentIndex: number, array: ODActualComparisonDate[]) => {
            return array
              .slice(0, currentIndex)
              .some(
                (item) => item.type === ComparisonDate.SECTION && item.dateSection === EMPTY_DATA,
              );
          };

          const isDisabledSection = (index: number) => {
            return hasEmptySectionBefore(index, array);
          };

          const isDisabledSpecified = (index: number) => {
            return hasEmptySectionBefore(index, array);
          };

          console.log("isDisabledSection", index, isDisabledSection(index));
          return (
            <div key={date.id} className="bg-slate-50 rounded-md p-4">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-sm font-medium leading-5 tracking-[1.25px]">
                  {t("comparison.comparisonIndex", { index: index + 1 })}
                </h3>
                <ASwitch
                  size="sm"
                  checked={date.enabled}
                  onCheckedChange={(enabled) => updateComparisonDate(date.id, { enabled })}
                />
              </div>

              {date.enabled && (
                <div className="flex gap-8 items-start">
                  {/* Left Column - Period Selection */}
                  <div className="flex-1 flex gap-4 items-center">
                    <div className="w-[18px] h-[18px] shrink-0">
                      <CustomRadio
                        disabled={isDisabledSection(index)}
                        checked={date.type === ComparisonDate.SECTION}
                        onClick={() =>
                          updateComparisonDate(date.id, { type: ComparisonDate.SECTION })
                        }
                      />
                    </div>
                    <ASelect
                      label={t("comparison.candidateDateSelection")}
                      value={date.dateSection}
                      onChange={(value: string) => {
                        updateComparisonDate(date.id, { dateSection: value });
                      }}
                      disabled={isDisabledSection(index)}
                      options={dateOption}
                      className="bg-white"
                      classNames={{
                        label: "bg-slate-50",
                      }}
                    />
                  </div>
                  <Separator orientation="vertical" className="w-px h-12! bg-gray-200 mt-2" />

                  {/* Right Column - Specified Date */}
                  <div className="flex-1 flex gap-4 items-center">
                    <div className="w-[18px] h-[18px] shrink-0 ">
                      <CustomRadio
                        disabled={isDisabledSpecified(index)}
                        checked={date.type === ComparisonDate.SPECIFIED}
                        onClick={() =>
                          updateComparisonDate(date.id, { type: ComparisonDate.SPECIFIED })
                        }
                      />
                    </div>
                    <ADatePicker
                      disabled={isDisabledSpecified(index)}
                      label={t("comparison.specifiedDate")}
                      selected={date?.dateSpecified}
                      onSelect={(value: Date | undefined) =>
                        updateComparisonDate(date.id, { dateSpecified: value })
                      }
                      className="h-11 w-full"
                      classNames={{
                        label: "bg-slate-50",
                        wrapper: "w-full",
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </ADialog>
  );
};
