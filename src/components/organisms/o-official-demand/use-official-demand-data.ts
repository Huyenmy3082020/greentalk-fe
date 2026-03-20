import React, { useState } from "react";
import { useShallow } from "zustand/shallow";

import { getFavoritePoints } from "@/components/molecules/m-popup/m-point-select-popup";
import { useDemandPointsSelectQuery } from "@/services/hooks";
import { usePointSelectStore } from "@/stores";
import { MenuId, type DemandPointSelect } from "@/types";

export function useOfficialDemandData() {
  const menuId = MenuId.OFFICIAL_DEMAND;
  const { pointsByScreen, hasInitFavoriteByScreen, addPointsByScreen, initScreen, currentTime } =
    usePointSelectStore(
      useShallow((state) => ({
        pointsByScreen: state.pointsByScreen,
        hasInitFavoriteByScreen: state.hasInitFavoriteByScreen,
        addPointsByScreen: state.addPointsByScreen,
        initScreen: state.initScreen,
        currentTime: state.currentTime,
      })),
    );

  const pointsSelected = React.useMemo(
    () => pointsByScreen[menuId]?.selectedPoints ?? [],
    [menuId, pointsByScreen],
  );
  const hasScreenPointState = React.useMemo(
    () => Boolean(pointsByScreen[menuId]),
    [menuId, pointsByScreen],
  );

  const { data: favoritePointData, isLoading: isFavoritePointLoading } = useDemandPointsSelectQuery(
    {
      queryParams: {
        demandType: menuId,
      },
    },
  );

  const [currentPointSelected, setCurrentPointSelected] = useState<DemandPointSelect>();

  React.useEffect(() => {
    initScreen(menuId);
  }, [menuId, initScreen]);

  React.useEffect(() => {
    if (pointsSelected?.length > 0) {
      setCurrentPointSelected(pointsSelected[0]);
    } else {
      setCurrentPointSelected(undefined);
    }
  }, [pointsSelected]);

  React.useEffect(() => {
    if (hasInitFavoriteByScreen[menuId] && hasScreenPointState) return;
    if (isFavoritePointLoading) return;

    const favoritePoints = getFavoritePoints(favoritePointData);
    addPointsByScreen(menuId, favoritePoints);
  }, [
    menuId,
    hasScreenPointState,
    hasInitFavoriteByScreen,
    favoritePointData,
    isFavoritePointLoading,
    addPointsByScreen,
  ]);

  return {
    pointsSelected,
    currentPointSelected,
    onSelectPoint: setCurrentPointSelected,
    currentTime,
  };
}
