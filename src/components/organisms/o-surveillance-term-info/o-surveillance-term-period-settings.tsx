import React from "react";
import { useTranslation } from "react-i18next";
import { createSearchParams, useNavigate } from "react-router";

import { OSurveillanceTermPeriodForm } from "./o-surveillance-term-period-form";
import { useSurveillanceTermContext } from "./o-surveillance-term-provider";

import { AButton } from "@/components/atoms/a-button";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { H6 } from "@/components/atoms/a-typography";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { ROUTES } from "@/lib/configs";
import { notification } from "@/lib/notification";
import { cn } from "@/lib/utils";
import { SurveillanceTermPeriod } from "@/types";

export const OSurveillanceTermPeriodSettings = () => {
  const { t } = useTranslation("surveillance-term");
  const navigate = useNavigate();
  const { termDetail, period, setPeriod, periodRangeDate, setPeriodRangeDate, periodYear } =
    useSurveillanceTermContext();

  const periodOptions = React.useMemo(() => {
    return [
      {
        label: t("field.normalPeriod"),
        id: SurveillanceTermPeriod.NORMAL,
        value: SurveillanceTermPeriod.NORMAL,
      },
      {
        label: t("field.specialPeriod"),
        id: SurveillanceTermPeriod.SPECIAL,
        value: SurveillanceTermPeriod.SPECIAL,
        className: cn({
          "text-red-500": period === SurveillanceTermPeriod.SPECIAL,
        }),
      },
    ];
  }, [t, period]);

  const handleRegister = () => {
    if (period === SurveillanceTermPeriod.SPECIAL) {
      const startMonth = periodRangeDate?.from?.getMonth() ?? new Date().getMonth();
      const startDay = periodRangeDate?.from?.getDate() ?? 0;
      const endMonth = periodRangeDate?.to?.getMonth() ?? new Date().getMonth();
      const endDay = periodRangeDate?.to?.getDate() ?? 0;

      if (startMonth > endMonth || (startMonth === endMonth && startDay > endDay)) {
        notification.error(t("message.alertPeriodReversal"));
        return;
      }
    }

    navigate({
      pathname: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_SETTING,
      search: createSearchParams({
        pid: String(termDetail?.pointId),
        pgid: termDetail?.periodGroupId ?? "",
        periodId: termDetail?.periodId ?? "",
        year: String(periodYear),
        startMM: String(periodRangeDate?.from?.getMonth() ?? 0 + 1),
        startDD: String(periodRangeDate?.from?.getDate() ?? 1),
        endMM: String(periodRangeDate?.to?.getMonth() ?? 0 + 1),
        endDD: String(periodRangeDate?.to?.getDate() ?? 1),
        periodSurveillanceType: period,
      }).toString(),
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <H6>{t("periodDateTitle")}</H6>
      <Card className="flex-1 border-none py-4 gap-6">
        <CardContent className="px-4 space-y-4">
          <ARadioGroup
            value={period}
            onValueChange={setPeriod}
            variant="horizontal"
            items={periodOptions}
          />
          <OSurveillanceTermPeriodForm
            updateYear={periodYear}
            dateRange={periodRangeDate}
            setDateRange={setPeriodRangeDate}
            isSelectYear={false}
          />
        </CardContent>
        <CardFooter className="px-4 justify-end">
          <AButton onClick={handleRegister}>{t("button.register", { ns: "common" })}</AButton>
        </CardFooter>
      </Card>
    </div>
  );
};
