import { del, get } from "../axios";

import type { DevicePointBatchData } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const deviceBatchService = {
  async getDevicePointBatch(deviceId: string): Promise<DevicePointBatchData> {
    const response = await get<DevicePointBatchData>(API_ENDPOINTS.DEVICE.GET_POINT_BATCH, {
      deviceId,
    });
    return response.data;
  },

  async deleteDevicePointAll(deviceId: string): Promise<void> {
    await del<void>(API_ENDPOINTS.DEVICE.DELETE_ALL_POINT_BATCH, {
      data: {
        deviceId,
      },
    });
  },
};
