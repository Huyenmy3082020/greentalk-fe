import type { ApiListData } from "./api.types";

export type Alarm = {
  eventId: string;

  lastUpdate: string;

  alertLevel: number;

  pointId: number;

  pointSignalType: number;

  eventTitle: string;

  eventMessage: string;

  alertOutbreakTime: string;

  alertCheckTime: string | null;

  alertRestorationTime: string | null;

  userId: string | null;

  alertConfirmed: number;

  surveillanceId: number;

  surveillanceType: number;

  alertTypeId: number;

  alertStatus: number;

  alertColor: string | null;
};
export type AlarmFilterQuery = {
  startDate: string;
  pointName: string;
  group: string;
  alertLevel: string[];
  confirmed: string[];
};

export type AlarmConfirmBody = {
  eventIdList: string[];
};

export type AlarmListResponse = ApiListData<Alarm>;
