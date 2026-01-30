import React from "react";
import { useTranslation } from "react-i18next";

import type { ODAnticipationData } from "@/types";

import { Body2, H5, Subtitle2 } from "@/components/atoms/a-typography";
import { Separator } from "@/components/ui/separator";
import { EMPTY_DATA } from "@/lib/configs";

interface StatsPanelProps {
  data: ODAnticipationData | null;
}

export function StatsPanel({ data }: StatsPanelProps) {
  const { t } = useTranslation("official-demand");

  const stats = React.useMemo(() => {
    if (!data) return null;
    const rate = parseFloat(data.rate) || 0;
    return {
      pointName: data.pointName ?? EMPTY_DATA,
      rate: `${Math.floor(rate)}%`,
      anticipationValue: data?.anticipationValue ?? EMPTY_DATA,
      desiredValue: data?.desiredValue ?? EMPTY_DATA,
      aiValue: data?.aiValue ?? EMPTY_DATA,
      piValue: data?.piValue ?? EMPTY_DATA,
    };
  }, [data]);

  return (
    <div className="flex flex-col gap-4 w-full lg:w-auto bg-slate-50 p-4 rounded-2xl h-full">
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-4 items-center justify-center row-span-2 min-h-[100px] text-center border-r border-r-gray-200">
          <Body2 className="text-muted-foreground">{t("stats.utilizationRate")}</Body2>
          <H5 className="font-bold">{stats?.rate}</H5>
        </div>
        <div className="text-center space-y-1">
          <Body2 className="text-muted-foreground text-center">
            {t("stats.predictedDemandValue")}
          </Body2>
          <Subtitle2 className="font-semibold">{stats?.anticipationValue}</Subtitle2>
        </div>
        <div className="text-center space-y-1">
          <Body2 className="text-muted-foreground">{t("stats.targetDemandValue")}</Body2>
          <Subtitle2 className="font-semibold">{stats?.desiredValue}</Subtitle2>
        </div>
      </div>

      {/* Current Values */}
      <Separator />
      <div className="grid grid-cols-2 gap-2">
        <div className="text-center space-y-1">
          <Body2 className="text-muted-foreground">{t("stats.currentInstantaneousPower")}</Body2>
          <Subtitle2 className="font-semibold">{stats?.aiValue}</Subtitle2>
        </div>
        <div className="text-center space-y-1">
          <Body2 className="text-muted-foreground">{t("stats.currentDemandValue")}</Body2>
          <Subtitle2 className="font-semibold">{stats?.piValue}</Subtitle2>
        </div>
      </div>
    </div>
  );
}
