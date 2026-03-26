import { del, get, post } from "../axios";

import type {
  ApiResponse,
  ControlDetailPoint,
  ControlMonitoringSetting,
  ControlSettingRow,
  DeleteItemControlsResponse,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

interface DeleteItemControlsRequest {
  controlPointId: number;
  periodGroupIds: number[];
}

interface ConfirmPriorityRequest {
  controlPointId: number;
  periodGroupIds: number[];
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
   * Description: Delete control settings (single or bulk).
   * @param {DeleteItemControlsRequest} dto - The control point ID and period group IDs.
   * @returns {Promise<ApiResponse<void>>} - The API response.
   */
  /**
   * Description: Delete item controls (single or bulk).
   */
  async deleteItemControls(
    dto: DeleteItemControlsRequest,
  ): Promise<ApiResponse<DeleteItemControlsResponse>> {
    return await del<DeleteItemControlsResponse>(API_ENDPOINTS.POINT_CONTROL.DELETE_ITEM_CONTROLS, {
      data: dto,
    });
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
