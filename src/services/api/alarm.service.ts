// import queryString from "query-string";
// import { get, post } from "../axios";
import { post } from "../axios";

import type { AlarmConfirmBody, AlarmFilterQuery, AlarmListResponse } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
export const mockAlarmListResponse: AlarmListResponse = {
  content: [
    {
      eventId: "ALM-001",
      lastUpdate: "2026-01-20T10:30:00Z",
      alertLevel: 1,
      pointId: 101,
      pointSignalType: 1,
      eventTitle: "Piポイント",
      eventMessage: "上限値を超えました",
      alertOutbreakTime: "2026-01-20 10:00",
      alertCheckTime: null,
      alertRestorationTime: null,
      userId: null,
      alertConfirmed: 0,
      surveillanceId: 1,
      surveillanceType: 1,
      alertTypeId: 1,
      alertStatus: 1,
      alertColor: "#FFD966",
    },
    {
      eventId: "ALM-002",
      lastUpdate: "2026-01-20T09:15:00Z",
      alertLevel: 2,
      pointId: 102,
      pointSignalType: 2,
      eventTitle: "Aiポイント",
      eventMessage: "下限値を下回りました",
      alertOutbreakTime: "2026-01-20 09:00",
      alertCheckTime: "2026-01-20 09:10",
      alertRestorationTime: null,
      userId: "Administrator",
      alertConfirmed: 1,
      surveillanceId: 2,
      surveillanceType: 2,
      alertTypeId: 2,
      alertStatus: 2,
      alertColor: "#FFB347",
    },
    {
      eventId: "ALM-003",
      lastUpdate: "2026-01-19T18:40:00Z",
      alertLevel: 3,
      pointId: 103,
      pointSignalType: 1,
      eventTitle: "Piポイント",
      eventMessage: "警報が継続しています",
      alertOutbreakTime: "2026-01-19 18:00",
      alertCheckTime: null,
      alertRestorationTime: null,
      userId: null,
      alertConfirmed: 0,
      surveillanceId: 3,
      surveillanceType: 1,
      alertTypeId: 3,
      alertStatus: 1,
      alertColor: "#FFA500",
    },
    {
      eventId: "ALM-004",
      lastUpdate: "2026-01-18T14:20:00Z",
      alertLevel: 4,
      pointId: 104,
      pointSignalType: 1,
      eventTitle: "Piポイント",
      eventMessage: "重大警報が発生しました",
      alertOutbreakTime: "2026-01-18 14:00",
      alertCheckTime: "2026-01-18 14:05",
      alertRestorationTime: "2026-01-18 15:00",
      userId: "Administrator",
      alertConfirmed: 1,
      surveillanceId: 4,
      surveillanceType: 1,
      alertTypeId: 4,
      alertStatus: 3,
      alertColor: "#FF4500",
    },
    {
      eventId: "ALM-005",
      lastUpdate: "2026-01-17T08:10:00Z",
      alertLevel: 1,
      pointId: 105,
      pointSignalType: 2,
      eventTitle: "Aiポイント",
      eventMessage: "値が正常範囲に戻りました",
      alertOutbreakTime: "2026-01-17 07:50",
      alertCheckTime: "2026-01-17 08:00",
      alertRestorationTime: "2026-01-17 08:05",
      userId: "Operator",
      alertConfirmed: 1,
      surveillanceId: 5,
      surveillanceType: 2,
      alertTypeId: 1,
      alertStatus: 4,
      alertColor: "#FFF176",
    },
  ],
};

export const alarmService = {
  /**
   * alarm get list
   */
  // async getListAlarm(filter: AlarmFilterQuery): Promise<AlarmListResponse> {
  //   const queryParams = filter ? queryString.stringify(filter) : "";
  //   const response = await get<AlarmListResponse>(`${API_ENDPOINTS.ALARM.GET_LIST}?${queryParams}`);
  //   return response.data;
  // },
  async getListAlarm(_: AlarmFilterQuery): Promise<AlarmListResponse> {
    return Promise.resolve(mockAlarmListResponse);
  },

  async confirmAlarm(body: AlarmConfirmBody): Promise<void> {
    await post<void>(API_ENDPOINTS.ALARM.CONFIRM, body);
  },

  async cancelConfirmAlarm(body: AlarmConfirmBody): Promise<void> {
    await post<void>(API_ENDPOINTS.ALARM.CANCEL_CONFIRM, body);
  },
};
