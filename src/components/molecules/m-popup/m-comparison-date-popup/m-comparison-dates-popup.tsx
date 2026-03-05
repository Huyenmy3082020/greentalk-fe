import { endOfDay } from "date-fns";
import { Timer } from "lucide-react";
import React from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { useShallow } from "zustand/shallow";

import { dateSection } from "../../../organisms/o-official-demand/o-official-demand-actual/actual-chart.helper";
import { CustomRadio } from "../../../organisms/o-official-demand/o-official-demand-actual/custom-radio";

import { hasEnableComparisonBefore } from "./m-comparison-date-popup.helper";

import type { ASelectOption } from "@/components/atoms/a-select/a-select.types";
import type { Matcher } from "react-day-picker";

import { ADatePicker } from "@/components/atoms/a-date-picker/a-date-picker";
import { ADialog } from "@/components/atoms/a-dialog";
import { ASelect } from "@/components/atoms/a-select/a-select";
import { ASwitch } from "@/components/atoms/a-switch";
import { H6, Subtitle1 } from "@/components/atoms/a-typography";
import { DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { formatDateTime, getRouteByPath, getYesterday } from "@/lib/helpers";
import { useComparisonDateStore } from "@/stores";
import { ComparisonDate, type MenuIdType } from "@/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}
export const MComparisonDatesPopup = ({ open, onOpenChange }: Props) => {
  const location = useLocation();
  const { t } = useTranslation("official-demand");
  const route = getRouteByPath(location.pathname);
  const menuId = route?.id as MenuIdType;

  const { comparisonDates, initScreen, confirmSelection, updateComparisonDates } =
    useComparisonDateStore(
      useShallow((state) => ({
        comparisonDates: state.comparisonDates,
        initScreen: state.initScreen,
        confirmSelection: state.confirmSelection,
        updateComparisonDates: state.updateComparisonDates,
      })),
    );

  const disabledDayFuture: Matcher = React.useMemo(() => {
    const yesterday = getYesterday();
    return { after: yesterday };
  }, []);

  const dateOption: ASelectOption[] = React.useMemo(() => {
    const today = new Date();
    return dateSection.map((date) => {
      const currentDate = endOfDay(date?.calc(today));
      return {
        value: formatDateTime(currentDate, "DISPLAY_WITH_TIME"),
        label: t(`${date.label}`, { date: formatDateTime(currentDate) }),
      };
    });
  }, [t]);

  const handleSubmit = () => {
    confirmSelection();
    onOpenChange(false);
  };

  React.useEffect(() => {
    if (!menuId) return;
    initScreen(menuId);
  }, [open, menuId, initScreen]);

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
          <DialogTitle>
            <H6>{t("comparison.title")}</H6>
          </DialogTitle>
          <div className="flex items-center gap-2">
            <Timer className="w-5 h-5 text-[#9ca3af]" />
            <Subtitle1>{t("comparison.today", { date: formatDateTime(new Date()) })}</Subtitle1>
          </div>
        </div>
      }
    >
      <div className="space-y-2">
        {comparisonDates.map((date, index, array) => {
          return (
            <div key={date.id} className="bg-slate-50 rounded-md p-4">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-sm font-medium leading-5 tracking-[1.25px]">
                  {t("comparison.comparisonIndex", { index: index + 1 })}
                </h3>
                <ASwitch
                  size="sm"
                  checked={date.enabled}
                  disabled={!hasEnableComparisonBefore(index, array)}
                  onCheckedChange={(enabled) => updateComparisonDates(date.id, { enabled })}
                />
              </div>

              <div className="flex gap-8 items-start">
                {/* Left Column - Period Selection */}
                <div className="flex-1 flex gap-4 items-center">
                  <div className="w-[18px] h-[18px] shrink-0">
                    <CustomRadio
                      disabled={!hasEnableComparisonBefore(index, array) || !date.enabled}
                      checked={date.type === ComparisonDate.SECTION}
                      onClick={() =>
                        updateComparisonDates(date.id, { type: ComparisonDate.SECTION })
                      }
                    />
                  </div>
                  <ASelect
                    autoFillValue
                    label={t("comparison.candidateDateSelection")}
                    value={date.dateSection}
                    onChange={(value: string) => {
                      updateComparisonDates(date.id, { dateSection: value });
                    }}
                    disabled={
                      !hasEnableComparisonBefore(index, array) ||
                      !date.enabled ||
                      date.type !== ComparisonDate.SECTION
                    }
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
                      disabled={!hasEnableComparisonBefore(index, array) || !date.enabled}
                      checked={date.type === ComparisonDate.SPECIFIED}
                      onClick={() =>
                        updateComparisonDates(date.id, { type: ComparisonDate.SPECIFIED })
                      }
                    />
                  </div>
                  <ADatePicker
                    disabled={
                      !hasEnableComparisonBefore(index, array) ||
                      !date.enabled ||
                      date.type !== ComparisonDate.SPECIFIED
                    }
                    disabledDay={disabledDayFuture}
                    label={t("comparison.specifiedDate")}
                    selected={date?.dateSpecified}
                    onSelect={(value: Date | undefined) =>
                      updateComparisonDates(date.id, { dateSpecified: value })
                    }
                    className="h-11 w-full"
                    classNames={{
                      label: "bg-slate-50",
                      wrapper: "w-full",
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </ADialog>
  );
};
