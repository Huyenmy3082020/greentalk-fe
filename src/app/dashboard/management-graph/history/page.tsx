import React from "react";
import { useShallow } from "zustand/shallow";

import { OManagementGraphHistory } from "@/components/organisms/o-management-history/o-management-history";
import { usePointSelectStore } from "@/stores";
import { MenuId, type DemandPointSelect } from "@/types";
const EMPTY_POINTS: DemandPointSelect[] = [];
export default function ManagementGraphHistoryPage() {
  const menuId = MenuId.MANAGEMENT_HISTORY;

  const selectedPoints = usePointSelectStore(
    (state) => state.pointsByScreen[menuId]?.selectedPoints ?? EMPTY_POINTS,
  );

  const { initScreen, currentTime } = usePointSelectStore(
    useShallow((state) => ({
      hasInitFavoriteByScreen: state.hasInitFavoriteByScreen,
      addPointsByScreen: state.addPointsByScreen,
      initScreen: state.initScreen,
      currentTime: state.currentTime,
    })),
  );

  React.useEffect(() => {
    initScreen(menuId);
  }, [menuId, initScreen]);

  return <OManagementGraphHistory selectedPoints={selectedPoints} currentTime={currentTime} />;
}
