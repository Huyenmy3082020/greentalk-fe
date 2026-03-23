import { Separator } from "@radix-ui/react-separator";
import React from "react";
import { useTranslation } from "react-i18next";
import { useShallow } from "zustand/shallow";

import { useSurveillanceTermContext } from "./o-surveillance-term-provider";
import {
  getScheduleCycleTypeName,
  getSurveillanceTermAverageCalculationName,
} from "./o-surveillance-term.helper";

import { AButton } from "@/components/atoms/a-button";
import { Content1, H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { EMPTY_DATA } from "@/lib/constants";
import { useSurveillanceTermStore } from "@/stores/surveillance-term.store";
import { SurveillanceTermType } from "@/types";

export const OSurveillanceTermBasicSettings = () => {
  const { t } = useTranslation("surveillance-term");
  const { basicInfo } = useSurveillanceTermStore(
    useShallow((state) => ({
      basicInfo: state.basicInfo,
    })),
  );

  const { surveillanceType, setOpenBasicPopup } = useSurveillanceTermContext();
  const data = React.useMemo(() => {
    const regCycle = Number(basicInfo?.cycle || 0) / 60;
    const regMask = Number(basicInfo?.maskTime || 0) / 60;

    return [
      { label: t("field.surName"), value: basicInfo?.periodGroupName },
      {
        label: t("field.cycle"),
        value: t("timeUnitWithValue.minuteWithValue", { value: regCycle, ns: "common" }),
        type: SurveillanceTermType.DEMAND,
      },
      {
        label: t("field.mask"),
        value: t("timeUnitWithValue.minuteWithValue", { value: regMask, ns: "common" }),
        type: SurveillanceTermType.DEMAND,
      },
      {
        label: t("field.demandUnit"),
        value: basicInfo?.dispDemandUnitName,
        type: SurveillanceTermType.DEMAND,
      },
      {
        label: t("field.useAi"),
        value: basicInfo?.dispDemandAiName,
        type: SurveillanceTermType.DEMAND,
      },
      {
        label: t("field.averageCalculation"),
        value: getSurveillanceTermAverageCalculationName(t, basicInfo?.averageCalculationId),
        type: SurveillanceTermType.DEMAND,
      },
      {
        label: t("field.scheduleCycleType"),
        value: getScheduleCycleTypeName(t, basicInfo?.scheduleCycleType),
        type: SurveillanceTermType.SCHEDULE_CYCLE,
      },
    ];
  }, [t, basicInfo]);

  return (
    <div className="flex flex-col gap-2">
      <H6>{t("basicTitle")}</H6>
      <Card className="flex-1 border-none py-4 gap-6">
        <CardContent className="px-4 space-y-2">
          {data
            ?.filter((d) => !d.type || d.type === surveillanceType)
            .map((item, index) => {
              return (
                <div key={index} className="w-full">
                  {index !== 0 && (
                    <Separator orientation="vertical" className="h-px bg-gray-200 mb-2" />
                  )}
                  <div className="flex gap-2 items-center">
                    <Subtitle1 className="min-w-[132px]">{`${item.label}:`}</Subtitle1>
                    <Content1 className="text-secondary-foreground break-all">{`${item?.value || EMPTY_DATA}`}</Content1>
                  </div>
                </div>
              );
            })}
        </CardContent>
        <CardFooter className="px-4 justify-end">
          <AButton onClick={() => setOpenBasicPopup(true)}>
            {t("button.change", { ns: "common" })}
          </AButton>
        </CardFooter>
      </Card>
    </div>
  );
};
