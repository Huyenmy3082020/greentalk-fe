import { del, get, post } from "../axios";

import type { ApiResponse, DevicePointBatchData, DevicePointsEditRequest } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const deviceBatchService = {
  async getDevicePointBatch(deviceId: string): Promise<DevicePointBatchData> {
    const response = await get<DevicePointBatchData>(API_ENDPOINTS.DEVICE.GET_POINT_BATCH, {
      deviceId,
    });
    return response.data;
  },

  async deleteAllDevicePoints(deviceId: string): Promise<ApiResponse<void>> {
    const params = {
      deviceId: Number(deviceId),
    };
    return await del<void>(API_ENDPOINTS.DEVICE.DELETE_ALL_POINT_BATCH, {
      params,
    });
  },

  async editDevicePointsBatch(request: DevicePointsEditRequest): Promise<ApiResponse<void>> {
    return await post<void>(API_ENDPOINTS.DEVICE.EDIT_POINT_BATCH, request);
  },
};
