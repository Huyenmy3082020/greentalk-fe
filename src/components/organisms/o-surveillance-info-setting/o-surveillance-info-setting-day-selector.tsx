import { useTranslation } from "react-i18next";

import type { WorkType } from "@/types";

import { ARadio } from "@/components/atoms/a-radio";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import {
  getUnworkDays,
  useSurveillanceInfoSettingStore,
} from "@/stores/surveillance-info-setting.store";

/** Day index mapping: 0=Sun, 1=Mon, 2=Tue ... 6=Sat */
const DAY_KEYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

interface OSurveillanceInfoSettingDaySelectorProps {
  /** Period surveillance type from API response. "1" = Normal, others = Special */
  periodSurveillanceType?: string;
}

export const OSurveillanceInfoSettingDaySelector = ({
  periodSurveillanceType,
}: OSurveillanceInfoSettingDaySelectorProps) => {
  const { t } = useTranslation("surveillance-info-setting");

  const activeTab = useSurveillanceInfoSettingStore((s) => s.activeTab);
  const workDays = useSurveillanceInfoSettingStore((s) => s.workDays);
  const setActiveTab = useSurveillanceInfoSettingStore((s) => s.setActiveTab);
  const toggleDay = useSurveillanceInfoSettingStore((s) => s.toggleDay);

  const unworkDays = getUnworkDays(workDays);

  /** Whether Special mode: hide radio + chips, lock to unwork tab */
  const isSpecialMode = periodSurveillanceType !== "1";

  /**
   * Check if a day (by index) is active in the current tab.
   */
  const isDayActive = (dayIndex: number): boolean => {
    if (activeTab === "work") {
      return workDays.includes(dayIndex);
    }
    return unworkDays.includes(dayIndex);
  };

  /**
   * Get chip style classes based on active state and current tab.
   */
  const getChipClasses = (dayIndex: number): string => {
    const active = isDayActive(dayIndex);

    if (!active) {
      return "bg-white text-slate-300 border-slate-200";
    }

    if (activeTab === "work") {
      return "bg-green-600 text-white border-green-600";
    }
    return "bg-red-500 text-white border-red-500";
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value as WorkType);
  };

  const handleDayToggle = (dayIndex: number) => {
    toggleDay(dayIndex);
  };

  /** In Special mode, hide radio + chips entirely */
  if (isSpecialMode) {
    return null;
  }

  return (
    <div className="flex flex-col gap-y-4 pb-4 border-b border-slate-100">
      <ARadioGroup
        value={activeTab}
        className="flex items-center gap-x-8"
        onValueChange={handleTabChange}
      >
        <ARadio value="work" id="radio-work-day">
          <span className="text-sm font-medium leading-none text-slate-800">{t("workDay")}</span>
        </ARadio>
        <ARadio value="unwork" id="radio-unwork-day">
          <span className="text-sm font-medium leading-none text-red-500">{t("unworkDay")}</span>
        </ARadio>
      </ARadioGroup>

      <div className="flex items-center gap-x-2">
        {DAY_KEYS.map((key, index) => (
          <button
            key={key}
            type="button"
            onClick={() => handleDayToggle(index)}
            className={`w-9 h-9 flex items-center justify-center border text-sm font-medium rounded-sm cursor-pointer transition-colors ${getChipClasses(index)}`}
          >
            {t(`dayOfWeek.${key}`)}
          </button>
        ))}
      </div>
    </div>
  );
};
