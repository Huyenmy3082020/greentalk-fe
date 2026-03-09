import React from "react";

import type { SurveillanceDetailSettings } from "@/types";

export const useSurveillanceDetailData = () => {
  const [selectSurveillance, setSelectSurveillance] =
    React.useState<SurveillanceDetailSettings | null>(null);
  return {
    selectSurveillance,
    setSelectSurveillance,
  };
};
