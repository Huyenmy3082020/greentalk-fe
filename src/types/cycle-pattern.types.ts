import type { ApiListData } from "./api.types";

export type CyclePattern = {
  cyclePatternId: string;
  cyclePatternName: string;
  note: string;
  cyclePatternTimeInfo: string;
  order: number;
  time?: number;
};

export type CyclePatternTime = {
  cycleSurveillanceOrder: number;
  cycleSurveillanceTime: number;
};
export interface CyclePatternList {
  cyclePatternId: string;
  cyclePatternName: string;
  note: string;
}

export interface CyclePatternInfo {
  id?: string;
  order: number;
  time: number;
}

export interface CyclePatternEditPayload {
  cyclePatternId?: number;
  cyclePatternName: string;
  note?: string;
  cycleSurveillanceTimes: CyclePatternTime[];
}

export interface CyclePatternRequest {
  keyword: string;
}
export type CyclePatternListResponse = ApiListData<CyclePattern>;
