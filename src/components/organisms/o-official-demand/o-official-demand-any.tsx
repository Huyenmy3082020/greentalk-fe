import { OfficialDemandActual } from "./o-official-demand-actual";
import { OfficialDemandAnticipation } from "./o-official-demand-anticipation";
import { OfficialDemandHeader } from "./o-official-demand-header";
import { OfficialDemandPower } from "./o-official-demand-power";
import { useOfficialDemandAnyData } from "./use-official-demand-any-data";

import { MenuId } from "@/types";

export const OfficialDemandAny = () => {
  const { pointsSelected, currentPointSelected, onSelectPoint } = useOfficialDemandAnyData();
  return (
    <div className="space-y-4">
      <OfficialDemandHeader
        onSelectPoint={onSelectPoint}
        pointsSelected={pointsSelected}
        currentPointSelected={currentPointSelected}
        isSelectedPoints={false}
      />
      <OfficialDemandAnticipation currentPointSelected={currentPointSelected} />
      <OfficialDemandActual
        currentPointSelected={currentPointSelected}
        menuId={MenuId.OFFICIAL_DEMAND_ANY}
      />
      <OfficialDemandPower currentPointSelected={currentPointSelected} />
    </div>
  );
};
