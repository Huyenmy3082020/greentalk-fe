"use client";

import { useEffect } from "react";
import { useSearchParams } from "react-router";

import { H4 } from "@/components/atoms/a-typography";
import { OSurveillanceInfoSettingContainer } from "@/components/organisms/o-surveillance-info-setting";
import { usePageHeader } from "@/providers/page-header";
import { useSurveillanceInfoSettingQuery } from "@/services/hooks/use-surveillance-info-setting";

const formatDateText = (dateStr?: string) => {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length >= 3) {
    return `${parts[1]}-${parts[2]}`;
  }
  return dateStr;
};

function SurveillanceInfoSettingHeader({
  pointId,
  periodGroupId,
}: {
  pointId: string;
  periodGroupId?: string;
}) {
  const { setRightContent, clearRightContent } = usePageHeader();
  const { data } = useSurveillanceInfoSettingQuery({ pointId, periodGroupId });

  useEffect(() => {
    if (data) {
      setRightContent(
        <div className="flex items-center gap-10">
          <H4 className="text-foreground">
            {formatDateText(data.startDate)}~{formatDateText(data.endDate)}
          </H4>
          <H4 className="text-foreground">{data.pointName}</H4>
        </div>,
      );
    }
    return () => {
      clearRightContent();
    };
  }, [data, setRightContent, clearRightContent]);

  return null;
}

export default function SurveillanceInfoSettingPage() {
  const searchParams = useSearchParams();
  const pointId = searchParams[0].get("pid") || searchParams[0].get("pointId");
  const periodGroupId = searchParams[0].get("pgid") || searchParams[0].get("periodGroupId");

  // Only render if we have a pointId
  if (!pointId) {
    return null;
  }

  return (
    <>
      <SurveillanceInfoSettingHeader pointId={pointId} periodGroupId={periodGroupId || undefined} />
      <OSurveillanceInfoSettingContainer
        pointId={pointId}
        periodGroupId={periodGroupId || undefined}
      />
    </>
  );
}
