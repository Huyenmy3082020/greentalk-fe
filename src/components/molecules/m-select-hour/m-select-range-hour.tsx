import React from "react";
import { useTranslation } from "react-i18next";

import { MSelectHour } from "./m-select-hour";

import type { MSelectRangeHourProps } from "./m-select-hour.types";

export const MSelectRangeHour = React.forwardRef<HTMLDivElement, MSelectRangeHourProps>(
  ({ ...props }, ref) => {
    const { t } = useTranslation("common");
    return (
      <div className="flex gap-2 items-center" ref={ref}>
        <MSelectHour label={t("select.startHour")} {...props} />
        <span className="text-gray-400">~</span>
        <MSelectHour label={t("select.endHour")} {...props} />
      </div>
    );
  },
);
