import { del, get, post } from "../axios";

import type {
  ApiResponse,
  ControlDetailPoint,
  ControlMonitoringSetting,
  ControlSettingRow,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

interface BulkDeleteSettingsRequest {
  settingIds: string[];
}

interface ConfirmPriorityRequest {
  pointId: string;
  settingIds: string[];
}

export const pointControlDetailService = {
  /**
   * Description: Get control point detail information.
   * @param {string} pointId - The point ID to fetch details for.
   * @returns {Promise<ControlDetailPoint>} - The control point detail data.
   */
  async getDetail(pointId: string): Promise<ControlDetailPoint> {
    const response = await get<ControlDetailPoint>(API_ENDPOINTS.POINT_CONTROL.GET_DETAIL(pointId));
    return response.data;
  },

  /**
   * Description: Get monitoring control information list for a point.
   * @param {string} pointId - The point ID to fetch monitoring data for.
   * @returns {Promise<ControlMonitoringSetting[]>} - The monitoring rows data.
   */
  async getMonitoring(
    controlPointIdBase: number,
    surveillanceType: number,
    periodGroupId: number,
  ): Promise<ControlMonitoringSetting[]> {
    const response = await get<ControlMonitoringSetting[]>(
      API_ENDPOINTS.POINT_CONTROL.GET_MONITORING(
        controlPointIdBase,
        surveillanceType,
        periodGroupId,
      ),
    );
    return response.data;
  },

  /**
   * Description: Get control settings list for a point.
   * @param {string} pointId - The point ID to fetch settings for.
   * @returns {Promise<ControlSettingRow[]>} - The control settings rows data.
   */
  async getSettings(pointId: string): Promise<ControlSettingRow[]> {
    const response = await get<ControlSettingRow[]>(
      API_ENDPOINTS.POINT_CONTROL.GET_SETTINGS(pointId),
    );
    return response.data;
  },

  /**
   * Description: Delete a single control setting.
   * @param {string} settingId - The setting ID to delete.
   * @returns {Promise<ApiResponse<void>>} - The API response.
   */
  async deleteSetting(settingId: string): Promise<ApiResponse<void>> {
    return await del<void>(API_ENDPOINTS.POINT_CONTROL.DELETE_SETTING(settingId));
  },

  /**
   * Description: Bulk delete multiple control settings.
   * @param {BulkDeleteSettingsRequest} dto - The setting IDs to delete.
   * @returns {Promise<ApiResponse<void>>} - The API response.
   */
  async bulkDeleteSettings(dto: BulkDeleteSettingsRequest): Promise<ApiResponse<void>> {
    return await del<void>(API_ENDPOINTS.POINT_CONTROL.BULK_DELETE_SETTINGS, { data: dto });
  },

  /**
   * Description: Confirm priority order of control settings.
   * @param {ConfirmPriorityRequest} dto - The point ID and ordered setting IDs.
   * @returns {Promise<ApiResponse<void>>} - The API response.
   */
  async confirmPriority(dto: ConfirmPriorityRequest): Promise<ApiResponse<void>> {
    return await post<void>(API_ENDPOINTS.POINT_CONTROL.CONFIRM_PRIORITY, dto);
  },
};
