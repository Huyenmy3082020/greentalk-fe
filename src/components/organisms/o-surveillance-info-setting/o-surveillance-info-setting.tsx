"use client";

import { useMemo } from "react";
import { useSearchParams } from "react-router";

import { OSurveillanceInfoSettingContainer } from "./o-surveillance-info-setting-container";

import type { GetInfoSettingParams } from "@/types";

import { H4 } from "@/components/atoms/a-typography";
import { cn } from "@/lib/utils";
import { useSurveillanceInfoSettingQuery } from "@/services/hooks/use-surveillance-info-setting";

const formatDateText = (dateStr?: string | null) => {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length >= 3) {
    return `${parts[1]}-${parts[2]}`;
  }
  return dateStr;
};

function SurveillanceInfoSettingHeader({ queryParams }: { queryParams: GetInfoSettingParams }) {
  const { data } = useSurveillanceInfoSettingQuery(queryParams);

  /** Derived date range text from query params and API data */
  const dateRangeText = useMemo(() => {
    if (!data) return "";

    const startDateParams =
      queryParams.startMM && queryParams.startDD
        ? `${queryParams.startMM}-${queryParams.startDD}`
        : "";
    const endDateParams =
      queryParams.endMM && queryParams.endDD ? `${queryParams.endMM}-${queryParams.endDD}` : "";

    const isNormal = queryParams.periodSurveillanceType === "1";

    const safeStart = isNormal
      ? formatDateText(data.startDate) || startDateParams
      : data.startDate
        ? queryParams.year + "-" + formatDateText(data.startDate)
        : queryParams.year + "-" + startDateParams;
    const safeEnd = isNormal
      ? formatDateText(data.endDate) || endDateParams
      : data.endDate
        ? queryParams.year + "-" + formatDateText(data.endDate)
        : queryParams.year + "-" + endDateParams;

    return safeStart && safeEnd ? `${safeStart}~${safeEnd}` : safeStart || safeEnd;
  }, [data, queryParams]);

  return (
    <div className="flex items-center justify-between">
      <H4 className="text-foreground shrink-0 whitespace-nowrap">{dateRangeText}</H4>
      {data?.wordingPageTitlePointName && (
        <H4 className={cn("text-foreground shrink-0 w-auto")}>
          【 {data?.wordingPageTitlePointName} 】
        </H4>
      )}
    </div>
  );
}

export const OSurveillanceInfoSetting = () => {
  const searchParams = useSearchParams();
  const pointId = searchParams[0].get("pid") || searchParams[0].get("pointId");
  const periodGroupId = searchParams[0].get("pgid") || searchParams[0].get("periodGroupId");

  // Only render if we have a pointId
  if (!pointId) {
    return null;
  }

  const queryParams: GetInfoSettingParams = {
    pointId: Number(pointId),
    periodGroupId: periodGroupId ? Number(periodGroupId) : undefined,
    periodSurveillanceType: searchParams[0].get("periodSurveillanceType") || undefined,
    year: searchParams[0].get("year") ? Number(searchParams[0].get("year")) : undefined,
    startMM: searchParams[0].get("startMM") || undefined,
    startDD: searchParams[0].get("startDD") || undefined,
    endMM: searchParams[0].get("endMM") || undefined,
    endDD: searchParams[0].get("endDD") || undefined,
    demandValueUnitId: searchParams[0].get("demandUnitId") || undefined,
    type:
      (searchParams[0].get("suType") === "2"
        ? searchParams[0].get("scheduleCycleType")
        : searchParams[0].get("suType")) || undefined,
    surveillanceType: searchParams[0].get("suType") || undefined,
    periodGroupName: searchParams[0].get("periodGroupName") || undefined,
  };

  return (
    <>
      <SurveillanceInfoSettingHeader queryParams={queryParams} />
      <OSurveillanceInfoSettingContainer queryParams={queryParams} />
    </>
  );
};
