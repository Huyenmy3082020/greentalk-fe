import { getDaysInMonth } from "date-fns";
import React from "react";
import { useTranslation } from "react-i18next";
import { createSearchParams, useNavigate } from "react-router";

import { useSurveillanceTermContext } from "./o-surveillance-term-provider";

import { AButton } from "@/components/atoms/a-button";
import { ARadioGroup } from "@/components/atoms/a-radio-group";
import { ASelect } from "@/components/atoms/a-select";
import { H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { ROUTES } from "@/lib/configs";
import { cn } from "@/lib/utils";
import { SurveillanceTermPeriod } from "@/types";

export const OSurveillanceTermSettingsPeriod = () => {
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

  const rangeTime = React.useMemo(() => {
    const { from, to } = periodRangeDate ?? {};
    return {
      startMM: from ? String(from.getMonth() + 1) : "",
      startDD: from ? String(from.getDate()) : "",
      endMM: to ? String(to.getMonth() + 1) : "",
      endDD: to ? String(to.getDate()) : "",
    };
  }, [periodRangeDate]);

  const monthOptions = React.useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));
  }, []);

  const startDayOptions = React.useMemo(() => {
    const month = periodRangeDate?.from?.getMonth() ?? 0;
    const max = getDaysInMonth(new Date(periodYear, month, 1));
    return Array.from({ length: max }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));
  }, [periodYear, periodRangeDate?.from]);

  const endDayOptions = React.useMemo(() => {
    const month = periodRangeDate?.to?.getMonth() ?? 0;
    const max = getDaysInMonth(new Date(periodYear, month, 1));
    return Array.from({ length: max }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1),
    }));
  }, [periodYear, periodRangeDate?.to]);

  const handleStartMMChange = (month: string) => {
    setPeriodRangeDate((prev) => {
      const day = prev?.from?.getDate() ?? 1;
      const maxDay = getDaysInMonth(new Date(periodYear, Number(month) - 1, 1));
      return {
        ...prev,
        from: new Date(periodYear, Number(month) - 1, Math.min(day, maxDay)),
      };
    });
  };

  const handleStartDDChange = (day: string) => {
    setPeriodRangeDate((prev) => {
      const month = prev?.from?.getMonth() ?? 0;
      return { ...prev, from: new Date(periodYear, month, Number(day)) };
    });
  };

  const handleEndMMChange = (month: string) => {
    setPeriodRangeDate((prev) => {
      const day = prev?.to?.getDate() ?? 1;
      const maxDay = getDaysInMonth(new Date(periodYear, Number(month) - 1, 1));
      return {
        from: prev?.from ?? new Date(),
        to: new Date(periodYear, Number(month) - 1, Math.min(day, maxDay)),
      };
    });
  };

  const handleEndDDChange = (day: string) => {
    setPeriodRangeDate((prev) => {
      const month = prev?.to?.getMonth() ?? 0;
      return {
        from: prev?.from ?? new Date(),
        to: new Date(periodYear, month, Number(day)),
      };
    });
  };

  const handleRegister = () => {
    if (period === SurveillanceTermPeriod.SPECIAL) {
      const startMonth = periodRangeDate?.from?.getMonth() ?? new Date().getMonth();
      const startDay = periodRangeDate?.from?.getDate() ?? 0;
      const endMonth = periodRangeDate?.to?.getMonth() ?? new Date().getMonth();
      const endDay = periodRangeDate?.to?.getDate() ?? 0;

      if (startMonth > endMonth || (startMonth === endMonth && startDay > endDay)) {
        alert(t("message.alertPeriodReversal"));
        return;
      }
    }

    navigate({
      pathname: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_SETTINGS,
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
        </CardContent>
        <CardFooter className="px-4 justify-end">
          <AButton onClick={handleRegister}>{t("button.register", { ns: "common" })}</AButton>
        </CardFooter>
      </Card>
    </div>
  );
};
