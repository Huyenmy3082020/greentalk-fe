export type ControlListPoint = {
  pointId: string;
  pointType: string;
  pointName: string;
  surveillance: string;
  controlValue: string;
  surveillancePointId?: string;
  authorityFlag: "0" | "1";
};

export interface ControlDetailPoint {
  pointId: string;
  pointName: string;
  device: string;
  measureType: string;
}

export interface ControlMonitoringRow {
  id: string;
  timeRange: string;
  upperOccurrence: string;
  upperRecovery: string;
  lowerOccurrence: string;
  lowerRecovery: string;
}

export interface ControlSettingRow {
  id: string;
  monitorType: string;
  monitorName: string;
  controlContent: string;
  priority: number;
}
