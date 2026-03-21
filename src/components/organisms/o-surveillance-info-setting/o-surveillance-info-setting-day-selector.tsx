import { useTranslation } from "react-i18next";

import { ARadio } from "@/components/atoms/a-radio";
import { ARadioGroup } from "@/components/atoms/a-radio-group";

export const OSurveillanceInfoSettingDaySelector = () => {
  const { t } = useTranslation("surveillance-info-setting");

  const daysList = [
    { key: "sun", bg: "bg-white", text: "text-red-500", border: "border-slate-200" },
    { key: "mon", bg: "bg-green-600", text: "text-white", border: "border-green-600" },
    { key: "tue", bg: "bg-green-600", text: "text-white", border: "border-green-600" },
    { key: "wed", bg: "bg-green-600", text: "text-white", border: "border-green-600" },
    { key: "thu", bg: "bg-white", text: "text-slate-300", border: "border-slate-200" },
    { key: "fri", bg: "bg-white", text: "text-slate-300", border: "border-slate-200" },
    { key: "sat", bg: "bg-white", text: "text-slate-300", border: "border-slate-200" },
  ];

  return (
    <div className="flex flex-col gap-y-4 pb-4 border-b border-slate-100">
      <ARadioGroup value="work" className="flex items-center gap-x-8" onValueChange={() => {}}>
        <ARadio value="work" id="r1">
          <span className="text-sm font-medium leading-none text-slate-800">{t("workDay")}</span>
        </ARadio>
        <ARadio value="unwork" id="r2">
          <span className="text-sm font-medium leading-none text-red-500">{t("unworkDay")}</span>
        </ARadio>
      </ARadioGroup>

      <div className="flex items-center gap-x-2">
        {daysList.map((day) => (
          <div
            key={day.key}
            className={`w-9 h-9 flex items-center justify-center border text-sm font-medium rounded-sm ${day.bg} ${day.text} ${day.border}`}
          >
            {t(`dayOfWeek.${day.key}`)}
          </div>
        ))}
      </div>
    </div>
  );
};
