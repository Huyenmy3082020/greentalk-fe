import axiosInstance, { get, put } from "../axios";

import type { AlarmFilterQuery, AlarmListResponse, UpdateAlarmConfirmBody } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const alarmService = {
  /**
   * alarm get list
   */
  async getListAlarm(filter: AlarmFilterQuery): Promise<AlarmListResponse> {
    const response = await get<AlarmListResponse>(API_ENDPOINTS.ALARM.GET_LIST, filter);
    return response.data;
  },

  /**
   * alarm update confirm
   */
  async updateConfirmAlarm(body: UpdateAlarmConfirmBody): Promise<void> {
    await put<void>(API_ENDPOINTS.ALARM.UPDATE_CONFIRM, {}, { params: { eventId: body.eventId } });
  },

  /**
   * alarm download
   */
  async downloadAlarm(filter: AlarmFilterQuery): Promise<Blob> {
    const response = await axiosInstance.post(API_ENDPOINTS.ALARM.DOWNLOAD, filter, {
      responseType: "blob",
    });
    return response.data;
  },
};
