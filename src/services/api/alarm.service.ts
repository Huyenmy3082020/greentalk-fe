import axiosInstance, { get, put } from "../axios";

import type {
  AlarmFilterQuery,
  AlarmListResponse,
  AlarmPopupSearchParams,
  AlarmPopupSearchResponse,
  AlarmPopupViewParams,
  Alarm,
  UpdateAlarmConfirmBody,
  ApiResponse,
} from "@/types";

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
  async updateConfirmAlarm(body: UpdateAlarmConfirmBody): Promise<ApiResponse<void>> {
    return await put<void>(
      API_ENDPOINTS.ALARM.UPDATE_CONFIRM,
      {},
      { params: { eventId: body.eventId } },
    );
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

  /**
   * Search Alarm Popup
   */
  async searchAlertPopup(params: AlarmPopupSearchParams): Promise<AlarmPopupSearchResponse> {
    const response = await get<AlarmPopupSearchResponse>(API_ENDPOINTS.ALARM.SEARCH_POPUP, params);
    return response.data;
  },

  /**
   *  Display Alarm
   */
  async viewAlertPopup(params: AlarmPopupViewParams): Promise<Alarm> {
    const response = await get<Alarm>(API_ENDPOINTS.ALARM.VIEW_POPUP, params);
    return response.data;
  },

  /**
   *
   */
  async confirmAlertPopup(params: AlarmPopupViewParams): Promise<ApiResponse> {
    return await put<ApiResponse>(
      API_ENDPOINTS.ALARM.CONFIRM_POPUP,
      {},
      {
        params,
      },
    );
  },
};
