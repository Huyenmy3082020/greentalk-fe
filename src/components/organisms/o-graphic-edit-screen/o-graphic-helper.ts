import type { GraphicPointList } from "@/types";

export function getPointType(dataPointList?: GraphicPointList): number {
  if (!dataPointList) return 1;

  const { pointSignalType, demandFlag } = dataPointList;

  if ([1, 2, 3, 4, 5, 6].includes(pointSignalType)) {
    return 1;
  }

  if ([7, 8, 9, 10].includes(pointSignalType)) {
    return 2;
  }

  if (pointSignalType === 11) {
    return demandFlag ? 4 : 3;
  }

  return 1;
}
