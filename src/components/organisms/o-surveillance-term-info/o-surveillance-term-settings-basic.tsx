import { Separator } from "@radix-ui/react-separator";
import React from "react";
import { useTranslation } from "react-i18next";

import { useSurveillanceTermContext } from "./o-surveillance-term-provider";

import { AButton } from "@/components/atoms/a-button";
import { Content1, H6, Subtitle1 } from "@/components/atoms/a-typography";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { EMPTY_DATA } from "@/lib/constants";

export const OSurveillanceTermSettingsBasic = () => {
  const { t } = useTranslation("surveillance-term");
  const { basicInfo } = useSurveillanceTermContext();
  const data = React.useMemo(() => {
    const regCycle = Number(basicInfo?.regCycle) / 60;
    const regMask = Number(basicInfo?.regMask) / 60;

    return [
      { label: "監視名称", value: basicInfo?.regSurName },
      {
        label: "サイクル",
        value: t("timeUnitWithValue.minuteWithValue", { value: regCycle, ns: "common" }),
      },
      {
        label: "マスク時間",
        value: t("timeUnitWithValue.minuteWithValue", { value: regMask, ns: "common" }),
      },
      {
        label: "デマンド用単位",
        value: basicInfo?.regDemandUnitName,
      },
      {
        label: "瞬時電力の使用",
        value: basicInfo?.regUseAiName,
      },
      {
        label: "予測平均設定",
        value: basicInfo?.regAverageCalculationName,
      },
    ];
  }, [t, basicInfo]);
  return (
    <div className="flex flex-col gap-2">
      <H6>監視基本情報</H6>
      <Card className="flex-1 border-none py-4 gap-6">
        <CardContent className="px-4 space-y-2">
          {data.map((item, index) => {
            return (
              <div key={index} className="w-full">
                {index !== 0 && (
                  <Separator orientation="vertical" className="h-px bg-gray-200 mb-2" />
                )}
                <div className="flex gap-2">
                  <Subtitle1 className="min-w-[132px]">{`${item.label}:`}</Subtitle1>
                  <Content1 className="text-secondary-foreground">{`${item?.value || EMPTY_DATA}`}</Content1>
                </div>
              </div>
            );
          })}
        </CardContent>
        <CardFooter className="px-4 justify-end">
          <AButton>変更</AButton>
        </CardFooter>
      </Card>
    </div>
  );
};
