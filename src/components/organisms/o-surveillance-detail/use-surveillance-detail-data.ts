import { useQueryStates } from "nuqs";
import React from "react";

import type { SurveillanceDetailSettings } from "@/types";

import { searchParams } from "@/lib/configs";
import { useSurveillanceDetailAlertQuery, useSurveillanceInfoDetailQuery } from "@/services/hooks";

export const useSurveillanceDetailData = () => {
  const [params] = useQueryStates(searchParams);
  const [selectSurveillance, setSelectSurveillance] =
    React.useState<SurveillanceDetailSettings | null>(null);

  const { data: surveillanceDetail, isLoading: isLoadingDetail } = useSurveillanceInfoDetailQuery(
    params?.pid,
    {
      enabled: !!params?.pid,
    },
  );

  const { data: surveillanceDetailAlert, isLoading: isLoadingDetailAlert } =
    useSurveillanceDetailAlertQuery(selectSurveillance?.surveillanceId ?? "", {
      enabled: !!selectSurveillance,
      staleTime: 0,
    });

  return {
    isLoadingDetail,
    isLoadingDetailAlert,
    surveillanceDetail,
    surveillanceDetailAlert,
    selectSurveillance,
    setSelectSurveillance,
  };
};
