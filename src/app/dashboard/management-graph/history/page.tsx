import React from "react";
import { useShallow } from "zustand/shallow";

import { getFavoritePoints } from "@/components/molecules/m-popup/m-point-select-popup";
import { OManagementGraphHistory } from "@/components/organisms/o-management-graph-history";
import { useGetFavoritePointConfig } from "@/services/hooks";
import { usePointSelectStore } from "@/stores";
import { MenuId } from "@/types";

export default function ManagementGraphHistoryPage() {
  const menuId = MenuId.MANAGEMENT_HISTORY;

  const { pointsByScreen, hasInitFavoriteByScreen, addPointsByScreen, initScreen } =
    usePointSelectStore(
      useShallow((state) => ({
        pointsByScreen: state.pointsByScreen,
        hasInitFavoriteByScreen: state.hasInitFavoriteByScreen,
        addPointsByScreen: state.addPointsByScreen,
        initScreen: state.initScreen,
      })),
    );

  const { data: favoritePointData } = useGetFavoritePointConfig({
    demandType: menuId,
  });

  const selectedPoints = React.useMemo(
    () => pointsByScreen[menuId]?.selectedPoints ?? [],
    [menuId, pointsByScreen],
  );

  React.useEffect(() => {
    initScreen(menuId);
  }, [menuId, initScreen]);

  React.useEffect(() => {
    if (!hasInitFavoriteByScreen[menuId] && favoritePointData) {
      addPointsByScreen(menuId, getFavoritePoints(favoritePointData));
    }
  }, [menuId, hasInitFavoriteByScreen, favoritePointData, addPointsByScreen]);

  return <OManagementGraphHistory selectedPoints={selectedPoints} />;
}
