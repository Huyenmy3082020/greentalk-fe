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
import { useSurveillanceTermDetailMutations } from "@/services/hooks";
import { SurveillanceTermPeriod } from "@/types";

export const OSurveillanceTermPeriodSettings = () => {
  const { t } = useTranslation("surveillance-term");
  const navigate = useNavigate();
  const { termDetail, period, setPeriod, periodFormValues, setPeriodFormValues, periodYear } =
    useSurveillanceTermContext();
  const { checkRegisterPeriod, isCheckingRegisterPeriod } = useSurveillanceTermDetailMutations();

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

  const handleRegister = async () => {
    const startMM = periodFormValues.startMM;
    const startDD = periodFormValues.startDD;
    const endMM = periodFormValues.endMM;
    const endDD = periodFormValues.endDD;

    if (period === SurveillanceTermPeriod.SPECIAL) {
      if (
        Number(startMM) > Number(endMM) ||
        (Number(startMM) === Number(endMM) && Number(startDD) > Number(endDD))
      ) {
        notification.error(t("message.alertPeriodReversal"));
        return;
      }
    }

    await checkRegisterPeriod(
      {
        pointId: termDetail?.pointId,
        year: periodYear,
        periodGroupId: termDetail?.periodGroupId,
        periodSurveillanceType: period,
        startMM: startMM.padStart(2, "0"),
        startDD: startDD.padStart(2, "0"),
        endMM: endMM.padStart(2, "0"),
        endDD: endDD.padStart(2, "0"),
      },
      {
        onSuccess: () => {
          navigate({
            pathname: ROUTES.DASHBOARD.UTILITY.SURVEILLANCE_INFO_SETTING,
            search: createSearchParams({
              pid: String(termDetail?.pointId),
              pgid: termDetail?.periodGroupId ?? "",
              periodId: termDetail?.periodId ?? "",
              periodGroupName: termDetail?.periodGroupName ?? "",
              year: String(periodYear),
              startMM: periodFormValues.startMM,
              startDD: periodFormValues.startDD,
              endMM: periodFormValues.endMM,
              endDD: periodFormValues.endDD,
              periodSurveillanceType: period,
              suType: String(termDetail?.surveillanceType),
              cycle: termDetail?.cycle ?? "",
              scheduleCycleType: termDetail?.scheduleCycleType ?? "",
              demandUnitId: termDetail?.demandUnitId ?? "",
              demandAiId: termDetail?.demandAiId ?? "",
            }).toString(),
          });
        },
      },
    );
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
            value={periodFormValues}
            onChange={setPeriodFormValues}
            isSelectYear={false}
          />
        </CardContent>
        <CardFooter className="px-4 justify-end">
          <AButton onClick={handleRegister} loading={isCheckingRegisterPeriod}>
            {t("button.register", { ns: "common" })}
          </AButton>
        </CardFooter>
      </Card>
    </div>
  );
};
