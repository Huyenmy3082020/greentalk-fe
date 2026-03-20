import { OfficialDemandActual } from "./o-official-demand-actual";
import { OfficialDemandAnticipation } from "./o-official-demand-anticipation";
import { OfficialDemandHeader } from "./o-official-demand-header";
import { OfficialDemandPower } from "./o-official-demand-power";
import { useOfficialDemandData } from "./use-official-demand-data";

import { MenuId } from "@/types";

export const OfficialDemand = () => {
  const { pointsSelected, currentPointSelected, currentTime, onSelectPoint } =
    useOfficialDemandData();
  return (
    <div className="space-y-4">
      <OfficialDemandHeader
        onSelectPoint={onSelectPoint}
        pointsSelected={pointsSelected}
        currentPointSelected={currentPointSelected}
        isSelectedPoints
        currentTime={currentTime}
      />
      <OfficialDemandAnticipation
        currentPointSelected={currentPointSelected}
        currentTime={currentTime}
      />
      <OfficialDemandActual
        currentTime={currentTime}
        currentPointSelected={currentPointSelected}
        menuId={MenuId.OFFICIAL_DEMAND}
      />
      <OfficialDemandPower currentTime={currentTime} currentPointSelected={currentPointSelected} />
    </div>
  );
};
