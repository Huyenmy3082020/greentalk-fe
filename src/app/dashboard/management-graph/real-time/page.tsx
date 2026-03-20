import React from "react";
import { useShallow } from "zustand/shallow";

import { getFavoritePoints } from "@/components/molecules/m-popup/m-point-select-popup";
import { OManagementRealtime } from "@/components/organisms/o-management-realtime/o-management-realtime";
import { useDemandPointsSelectQuery } from "@/services/hooks";
import { usePointSelectStore } from "@/stores";
import { MenuId } from "@/types";

export default function ManagementGraphRealTimePage() {
  const menuId = MenuId.MANAGEMENT_REALTIME;

  /** Get Point Favorite In Real Time */
  const { data: favoritePointData, isLoading: isFavoritePointLoading } = useDemandPointsSelectQuery(
    {
      queryParams: {
        demandType: menuId,
      },
    },
  );

  /** Point Selected Store In Session Storage */
  const { pointsByScreen, hasInitFavoriteByScreen, currentTime, addPointsByScreen, initScreen } =
    usePointSelectStore(
      useShallow((state) => ({
        pointsByScreen: state.pointsByScreen,
        hasInitFavoriteByScreen: state.hasInitFavoriteByScreen,
        addPointsByScreen: state.addPointsByScreen,
        initScreen: state.initScreen,
        currentTime: state.currentTime,
      })),
    );

  const selectedPoints = React.useMemo(
    () => pointsByScreen[menuId]?.selectedPoints ?? [],
    [menuId, pointsByScreen],
  );

  const hasScreenPointState = React.useMemo(
    () => Boolean(pointsByScreen[menuId]),
    [menuId, pointsByScreen],
  );

  /** Get Init Point Screen  */
  React.useEffect(() => {
    initScreen(menuId);
  }, [menuId, initScreen]);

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
  return <OManagementRealtime selectedPoints={selectedPoints} currentTime={currentTime} />;
}
