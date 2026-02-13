import React, { useState } from "react";
import { useShallow } from "zustand/shallow";

import { getFavoritePoints } from "./o-official-demand.helper";

import { useDemandPointsSelectQuery } from "@/services/hooks";
import { usePointSelectStore } from "@/stores";
import { MenuId, type DemandPointSelect } from "@/types";

export function useOfficialDemandData() {
  const menuId = MenuId.OFFICIAL_DEMAND;
  const { pointsByScreen, hasInitFavoriteByScreen, addPointsByScreen } = usePointSelectStore(
    useShallow((state) => ({
      pointsByScreen: state.pointsByScreen,
      hasInitFavoriteByScreen: state.hasInitFavoriteByScreen,
      addPointsByScreen: state.addPointsByScreen,
    })),
  );

  const pointsSelected = pointsByScreen[menuId];

  const { data: favoritePointData } = useDemandPointsSelectQuery({
    queryParams: {
      demandType: menuId,
    },
  });

  console.log("favoritePointData", favoritePointData);

  const [currentPointSelected, setCurrentPointSelected] = useState<DemandPointSelect>();

  React.useEffect(() => {
    if (pointsSelected?.length > 0) {
      setCurrentPointSelected(pointsSelected[0]);
    } else {
      setCurrentPointSelected(undefined);
    }
  }, [pointsSelected]);

  React.useEffect(() => {
    if (!hasInitFavoriteByScreen[menuId] && favoritePointData) {
      const favoritePoints = getFavoritePoints(favoritePointData);
      addPointsByScreen(menuId, favoritePoints);
      return;
    }
  }, [menuId, hasInitFavoriteByScreen, favoritePointData, addPointsByScreen]);

  return {
    pointsSelected,
    currentPointSelected,
    onSelectPoint: setCurrentPointSelected,
  };
}
