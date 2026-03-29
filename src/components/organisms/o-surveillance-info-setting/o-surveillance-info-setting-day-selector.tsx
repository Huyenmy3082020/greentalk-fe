import { useTranslation } from "react-i18next";

import type { WorkType } from "@/types";

import { AButton } from "@/components/atoms/a-button";
import { ARadio, ARadioItem } from "@/components/atoms/a-radio";
import {
  getUnworkDays,
  useSurveillanceInfoSettingStore,
} from "@/stores/surveillance-info-setting.store";

const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

interface OSurveillanceInfoSettingDaySelectorProps {
  periodSurveillanceType?: string;
}

export const OSurveillanceInfoSettingDaySelector = ({
  periodSurveillanceType,
}: OSurveillanceInfoSettingDaySelectorProps) => {
  const { t } = useTranslation(["surveillance-info-setting", "surveillance-control", "common"]);

  const activeTab = useSurveillanceInfoSettingStore((s) => s.activeTab);
  const workDays = useSurveillanceInfoSettingStore((s) => s.workDays);
  const setActiveTab = useSurveillanceInfoSettingStore((s) => s.setActiveTab);
  const toggleDay = useSurveillanceInfoSettingStore((s) => s.toggleDay);

  const unworkDays = getUnworkDays(workDays);

  const isSpecialMode = periodSurveillanceType !== "1";

  const isDayActive = (dayIndex: number): boolean => {
    if (activeTab === "work") {
      return workDays.includes(dayIndex);
    }
    return unworkDays.includes(dayIndex);
  };

  const getChipClasses = (dayIndex: number): string => {
    const active = isDayActive(dayIndex);
    const hoverClass =
      activeTab === "work"
        ? "hover:bg-primary hover:text-white"
        : "hover:bg-red-500 hover:text-white";

    if (!active) {
      return `bg-gray-50 text-gray-400 border-gray-200 ${hoverClass}`;
    }

    if (activeTab === "work") {
      return `bg-primary text-white border-primary ${hoverClass}`;
    }
    return `bg-red-500 text-white border-red-500 ${hoverClass}`;
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value as WorkType);
  };

  const handleDayToggle = (dayIndex: number) => {
    toggleDay(dayIndex);
  };

  if (isSpecialMode) {
    return null;
  }

  return (
    <div className="flex flex-col gap-y-4 pb-4 border-b border-slate-100">
      <ARadio
        value={activeTab}
        className="flex flex-row items-center gap-x-8"
        onValueChange={handleTabChange}
      >
        <ARadioItem value="work" id="radio-work-day">
          <span className="text-sm font-medium leading-none text-slate-800">
            {t("surveillance-control:workingDays")}
          </span>
        </ARadioItem>
        <ARadioItem value="unwork" id="radio-unwork-day">
          <span className="text-sm font-medium leading-none text-red-500">
            {t("surveillance-control:nonWorkingDays")}
          </span>
        </ARadioItem>
      </ARadio>

      <div className="flex items-center gap-x-2">
        {DAY_KEYS.map((key, index) => (
          <AButton
            key={key}
            type="button"
            onClick={() => handleDayToggle(index)}
            className={`w-9 h-9 flex items-center justify-center border text-sm font-medium rounded-sm cursor-pointer transition-colors ${getChipClasses(index)}`}
          >
            {t(`common:weekdays.${index}`)}
          </AButton>
        ))}
      </div>
    </div>
  );
};
