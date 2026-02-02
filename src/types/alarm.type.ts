import type { ApiListData } from "./api.types";

export type Alarm = {
  eventId: string;
  lastUpdate: number;
  alertLevel: number;
  pointId: number;
  pointSignalType: number;
  eventTitle: string;
  eventMessage: string;
  alertOutbreakTime: string;
  alertCheckTime: string;
  alertRestorationTime: string;
  userId: string;
  alertConfirmed: number;
  surveillanceId: number;
  surveillanceType: number;
  alertTypeId: number;
  alertStatus: number;
  alertColor: string;
  alertLevelS: string;
  pointName: string;
  alertOutbreakTimeS: string;
  alertRestorationTimeS: string;
  alertCheckTimeS: string;
};
export type AlarmFilterQuery = {
  groupId: number | null;
  levels: number[];
  toAlertOutbreakTime: string;
  fromAlertOutbreakTime: string;
  confirm: number | null;
  groupName: string;
  confirmName: string;
};

export type UpdateAlarmConfirmBody = {
  eventId: string;
};

export type AlarmListResponse = ApiListData<Alarm>;
