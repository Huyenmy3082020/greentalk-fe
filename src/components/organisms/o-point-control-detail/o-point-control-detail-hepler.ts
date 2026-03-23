import type { TFunction } from "i18next";

import { EMPTY_DATA } from "@/lib/constants";

export const getSurveillanceTypeLabel = (type: number, t: TFunction) => {
  switch (type) {
    case 1:
      return t("surveillanceType.updown");
    case 2:
      return t("surveillanceType.demand");
    case 3:
      return t("surveillanceType.schedule");
    case 4:
      return t("surveillanceType.cycle");
    default:
      return EMPTY_DATA;
  }
};
