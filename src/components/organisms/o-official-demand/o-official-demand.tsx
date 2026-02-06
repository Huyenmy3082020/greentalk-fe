import { OfficialDemandActual } from "./o-official-demand-actual";
import { OfficialDemandAnticipation } from "./o-official-demand-anticipation";
import { OfficialDemandHeader } from "./o-official-demand-header";
import { OfficialDemandPower } from "./o-official-demand-power";
import { useOfficialDemandData } from "./use-official-demand-data";

export const OfficialDemand = () => {
  const { pointSelectedList, currentPointSelected, onSelectPoint } = useOfficialDemandData();
  return (
    <div className="space-y-4">
      <OfficialDemandHeader
        onSelectPoint={onSelectPoint}
        pointSelectedList={pointSelectedList}
        currentPointSelected={currentPointSelected}
      />
      <OfficialDemandAnticipation currentPointSelected={currentPointSelected} />
      <OfficialDemandActual currentPointSelected={currentPointSelected} />
      <OfficialDemandPower currentPointSelected={currentPointSelected} />
    </div>
  );
};
