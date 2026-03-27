import { get, put } from "../axios";

import type {
  ApiListData,
  ControlExecutionRequest,
  PointControlSettings,
  ControlSettingsPointType,
  ControlSettingsUnit,
  GetControlSettingsPointTypeParams,
  GetControlSettingsUnitParams,
  BatchControlPointResult,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const controlSettingService = {
  async getControlSettingsUnit(
    params: GetControlSettingsUnitParams,
  ): Promise<ApiListData<ControlSettingsUnit>> {
    const response = await get<ApiListData<ControlSettingsUnit>>(
      API_ENDPOINTS.CONTROL_SETTING.GET_UNIT,
      params,
    );
    return response.data;
  },
  /**
   * Get Point Type List
   */
  async getControlSettingsPointType(
    params: GetControlSettingsPointTypeParams,
  ): Promise<ApiListData<ControlSettingsPointType>> {
    const response = await get<ApiListData<ControlSettingsPointType>>(
      API_ENDPOINTS.CONTROL_SETTING.GET_POINT_TYPE,
      params,
    );
    return response.data;
  },
  /**
   * Search control points by filter params
   */
  async searchControlSettingsPoints(params: {
    groupId?: string;
    pointType?: string;
    unitId?: string;
  }): Promise<PointControlSettings[]> {
    const response = await get<PointControlSettings[]>(
      API_ENDPOINTS.CONTROL_SETTING.SEARCH,
      params,
    );
    return response.data;
  },

  /**
   * Execute batch control (validate or write phase)
   */
  async controlSettingsExecution(
    payload: ControlExecutionRequest,
  ): Promise<BatchControlPointResult[]> {
    const response = await put<BatchControlPointResult[]>(
      API_ENDPOINTS.CONTROL_SETTING.BATCH_CONTROL,
      payload,
    );
    return response.data;
  },
};
