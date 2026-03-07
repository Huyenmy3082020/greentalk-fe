export function getPointType(pointSignalType?: number, demandFlag?: boolean) {
  if (!pointSignalType) return 1;

  if (
    pointSignalType === 1 ||
    pointSignalType === 2 ||
    pointSignalType === 3 ||
    pointSignalType === 4 ||
    pointSignalType === 5 ||
    pointSignalType === 6
  ) {
    return 1;
  }

  if (
    pointSignalType === 7 ||
    pointSignalType === 8 ||
    pointSignalType === 9 ||
    pointSignalType === 10
  ) {
    return 2;
  }

  if (pointSignalType === 11) {
    return demandFlag ? 4 : 3;
  }

  return 1;
}
