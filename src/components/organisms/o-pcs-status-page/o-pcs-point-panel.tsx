import PointRow from "./o-pcs-point-row";

import type { HoveredBit, NormalizedPoint, PcsStatusMap } from "@/types";

interface OPcsPointPanelProps {
  points: NormalizedPoint[];
  statusMap: PcsStatusMap;
  onBitHover: (payload: HoveredBit) => void;
  onBitLeave: () => void;
}

export function OPcsPointPanel({ points, statusMap, onBitHover, onBitLeave }: OPcsPointPanelProps) {
  return (
    <div className="max-lg:w-max overflow-x-auto">
      {points.map((point) => (
        <PointRow
          key={point.deviceDataId}
          point={point}
          statusMap={statusMap}
          onBitHover={onBitHover}
          onBitLeave={onBitLeave}
        />
      ))}
    </div>
  );
}
