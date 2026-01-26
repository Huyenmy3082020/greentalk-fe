import { PointInfoSignal, type PointInfoSignalType } from "@/types/point-info.types";

export const POINT_SIGNAL_LABEL: Record<PointInfoSignalType, string> = {
  [PointInfoSignal.DI1]: "Di1",
  [PointInfoSignal.DI2]: "Di2",
  [PointInfoSignal.IDI1]: "iDi1",
  [PointInfoSignal.IDI2]: "iDi2",
  [PointInfoSignal.IDI3]: "iDi3",
  [PointInfoSignal.DO]: "Do",
  [PointInfoSignal.AI]: "Ai",
  [PointInfoSignal.AO]: "Ao",
  [PointInfoSignal.AI_ENUM]: "Ai Enum",
  [PointInfoSignal.AO_ENUM]: "Ao Enum",
  [PointInfoSignal.PI]: "Pi",
};

export const FUNCTION_VARIABLE_COUNT_DYNAMIC = -1;
