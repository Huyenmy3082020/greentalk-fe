import React from "react";
import { useTranslation } from "react-i18next";

import { Caption, Subtitle2 } from "@/components/atoms/a-typography";

export const OSurveillanceTermLegend = () => {
  const { t } = useTranslation("surveillance-term");
  const legends = React.useMemo(() => {
    return [
      {
        color: "var(--color-white)",
        title: t("legends.noSchedule"),
      },
      {
        color: "var(--color-green-100)",
        title: t("legends.workSchedule"),
      },
      {
        color: "var(--color-yellow-100)",
        title: t("legends.unworkSchedule"),
      },
      {
        color: "var(--color-red-100)",
        title: t("legends.specialSchedule"),
      },
    ];
  }, [t]);
  return (
    <div className="flex flex-col gap-4">
      <Subtitle2>{t("legends.legend")}</Subtitle2>
      <div className="flex flex-col gap-2">
        {legends.map((legend, index) => (
          <div key={index} className="flex gap-2 items-center">
            <div
              className="size-6 border border-slate-200"
              style={{
                background: legend.color,
              }}
            />
            <Caption>{legend.title}</Caption>
          </div>
        ))}
      </div>
    </div>
  );
};
