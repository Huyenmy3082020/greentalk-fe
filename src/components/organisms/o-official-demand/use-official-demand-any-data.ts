import React, { useState } from "react";

import { getFavoritePoints } from "@/components/molecules/m-popup/m-point-select-popup";
import { useDemandPointsSelectQuery } from "@/services/hooks";
import { MenuId, type DemandPointSelect } from "@/types";

export function useOfficialDemandAnyData() {
  const menuId = MenuId.OFFICIAL_DEMAND_ANY;

  const { data: favoritePointData } = useDemandPointsSelectQuery({
    queryParams: {
      demandType: menuId,
    },
  });

  const [currentPointSelected, setCurrentPointSelected] = useState<DemandPointSelect>();

  const pointsSelected: DemandPointSelect[] = React.useMemo(() => {
    if (!favoritePointData) return [];
    const favoritePoints = getFavoritePoints(favoritePointData);
    return favoritePoints.map((favoritePoint) => ({
      ...favoritePoint,
    }));
  }, [favoritePointData]);

  React.useEffect(() => {
    if (pointsSelected.length > 0) {
      setCurrentPointSelected(pointsSelected[0]);
    } else {
      setCurrentPointSelected(undefined);
    }
  }, [pointsSelected]);

  return {
    pointsSelected,
    currentPointSelected,
    onSelectPoint: setCurrentPointSelected,
  };
}
