import type { ApiListData } from "./api.types";

export type ControlListPoint = {
  pointId: string;
  pointType: string;
  pointName: string;
  surveillance: string;
  controlValue: string;
  surveillancePointId?: string | null;
  authorityFlag: "0" | "1";
};
export type ControlListPointResponse = ApiListData<ControlListPoint>;

export type ControlGroup = {
  id: number;
  name: string;
};

// export interface ControlDetailPoint {
//   pointId: string;
//   pointName: string;
//   device: string;
//   measureType: string;
// }

// export interface ControlMonitoringRow {
//   id: string;
//   timeRange: string;
//   upperOccurrence: string;
//   upperRecovery: string;
//   lowerOccurrence: string;
//   lowerRecovery: string;
// }

export interface ControlSettingRow {
  surveillanceType: number;
  surveillanceName: string;
  surveillanceTypeName: string;
  controlValue: string;
  controlFlag: boolean;
  periodGroupId: string;
  controlPointId: string;
  authorityFlag: string;
  controlPointIdBase: number;
}

export interface ControlMonitoringSetting {
  header: {
    col1: string;
    col2: string;
    col3: string;
    col4: string;
    col5: string;
  };
  surveillanceList: ControlMonitoringRow[];
}

export interface ControlMonitoringRow {
  timeStart: string;
  timeEnd: string;
  alertValue1: string;
  alertRestorationValue1: string;
  alertValue2: string;
  alertRestorationValue2: string;
  alertValue3: string;
  alertRestorationValue3: string;
  alertValue4: string;
  alertRestorationValue4: string;
}

export interface ControlDetailPoint {
  pointId: number;
  pointType: string;
  pointName: string;
  deviceProductName: string;
  deviceModelNumber: string;
  unitName: string;
  controlDetailResponseList: ControlSettingRow[];
}
export type ControlListPointQuery = {
  groupId: string;
};

export interface ISelectPointControlSetting {
  controlPointId: string;
  controlPointIdBase: number;
  surveillanceType: number;
  periodGroupId: number;
}
export type DeleteItemControlsRequest = {
  controlPointId: number;
  periodGroupIds: number[];
};

export type DeleteItemControlsMutationVariables = DeleteItemControlsRequest & {
  deleteAll?: boolean;
};

export interface DeleteItemControlsResponse {
  deleteAll: boolean;
}
