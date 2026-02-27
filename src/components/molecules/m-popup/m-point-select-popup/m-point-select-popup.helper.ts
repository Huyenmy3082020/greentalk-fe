import type { DemandPointSelect } from "@/types";
/**
 * Function used to get a list of favorite points from the point configuration.
 * @param points - List of points that can contain favorite flags.
 * @returns List of points filtered by the `isFavorite` flag.
 */
export const getFavoritePoints = (points?: DemandPointSelect[]): DemandPointSelect[] => {
  if (!points) return [];
  return points.filter((point) => point?.isFavorite);
};

export const getSelectedPointRowKey = (point: DemandPointSelect, index?: number) =>
  point?.date ? `${point.pointId}-${point.date}-${index}` : `${point.pointId}-${index}`;
