import type { TFunction } from "i18next";

import { SurveillanceTypeKey, type SurveillanceTypeKeyType } from "@/types";

export const getSurveillanceTypeName = (
  surveillanceTypeKey: SurveillanceTypeKeyType,
  t: TFunction,
) => {
  const surveillanceTypeMap: Record<SurveillanceTypeKeyType, string> = {
    [SurveillanceTypeKey.UPDOWN]: t("surveillance-info:surveillanceType.updown"),
    [SurveillanceTypeKey.DEMAND]: t("surveillance-info:surveillanceType.demand"),
    [SurveillanceTypeKey.CYCLE]: t("surveillance-info:surveillanceType.cycle"),
    [SurveillanceTypeKey.SCHEDULE]: t("surveillance-info:surveillanceType.schedule"),
  };
  return surveillanceTypeMap[surveillanceTypeKey];
};
