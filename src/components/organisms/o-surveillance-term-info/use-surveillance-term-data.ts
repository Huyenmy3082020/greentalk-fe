import { useQueryStates } from "nuqs";
import React from "react";
import { useTranslation } from "react-i18next";

import { getSurveillanceTermBasicPopupTitle } from "./o-surveillance-term.helper";

import type { SurveillanceTermDetailQueryParams } from "@/types";

import { searchParams } from "@/lib/configs";
import { useSurveillanceTermDetail } from "@/services/hooks";

export const useSurveillanceTermData = () => {
  const { t } = useTranslation("surveillance-term");
  const [params] = useQueryStates(searchParams);
  const [openBasicPopup, setOpenBasicPopup] = React.useState<boolean>(false);

  const detailParams: SurveillanceTermDetailQueryParams = React.useMemo(() => {
    return {
      pointId: params.pid,
      periodGroupId: params.pgid,
    };
  }, [params]);

  const { data: termDetail, isLoading: isDetailLoading } = useSurveillanceTermDetail(detailParams, {
    enabled: !!params.pid,
  });

  console.log("termDetail", termDetail);

  const basicPopupTitle = React.useMemo(() => {
    if (!termDetail?.surveillanceType) return "";
    return getSurveillanceTermBasicPopupTitle(t, termDetail?.surveillanceType);
  }, [t, termDetail?.surveillanceType]);

  React.useEffect(() => {
    if (termDetail?.periodGroupId || isDetailLoading) return;
    setOpenBasicPopup(true);
  }, [termDetail, isDetailLoading]);

  return {
    isDetailLoading,
    basicPopupTitle,
    openBasicPopup,
    setOpenBasicPopup,
  };
};
