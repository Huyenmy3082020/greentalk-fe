import type { TFunction } from "i18next";

import { SurveillanceTermType, type SurveillanceTermTypeType } from "@/types";

export const getSurveillanceTermBasicPopupTitle = (
  t: TFunction,
  surveillanceType: SurveillanceTermTypeType,
) => {
  const titleMap: Record<SurveillanceTermTypeType, string> = {
    [SurveillanceTermType.DEMAND]: t("modal.basicInfo.title.demand"),
    [SurveillanceTermType.SCHEDULE_CYCLE]: t("modal.basicInfo.title.scheduleCycle"),
    [SurveillanceTermType.LIMIT]: t("modal.basicInfo.title.limit"),
  };
  return titleMap[surveillanceType];
};
