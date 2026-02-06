import React, { useState } from "react";
import { useShallow } from "zustand/shallow";

import { usePointSelectStore } from "@/stores";
import { ODChartColor, type ODChartColorsType, MenuId, type DemandPointSelect } from "@/types";

export function useOfficialDemandData() {
  const pointsByScreen = usePointSelectStore(useShallow((state) => state.pointsByScreen));
  const pointSelectedList = pointsByScreen[MenuId.OFFICIAL_DEMAND];
  console.log("pointSelectedList", pointSelectedList);

  const [currentPointSelected, setCurrentPointSelected] = useState<DemandPointSelect>();

  const [colors] = useState<ODChartColorsType>(ODChartColor);

  React.useEffect(() => {
    if (pointSelectedList?.length > 0) {
      setCurrentPointSelected(pointSelectedList[0]);
    } else {
      setCurrentPointSelected(undefined);
    }
  }, [pointSelectedList]);

  return {
    pointSelectedList,
    currentPointSelected,
    colors,
    onSelectPoint: setCurrentPointSelected,
  };
}
