import type { ApiListData } from "./api.types";

export type CyclePattern = {
  cyclePatternId: string;
  cyclePatternName: string;
  note: string;
  cyclePatternTimeInfo: string;
  order: number;
  time?: number;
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

export interface CyclePatternUpsertPayload {
  id?: string;
  name: string;
  notes?: string;
  cyclePatternInfos: CyclePatternInfo[];
}

export interface CyclePatternRequest {
  keyword: string;
}
export type CyclePatternListResponse = ApiListData<CyclePattern>;
