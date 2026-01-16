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
  notes?: string | null;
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
