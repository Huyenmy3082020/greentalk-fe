import type { DeviceList, UpsertDevice } from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { del, get, post, put } from "@/services/axios";

export const deviceService = {
  /**
   * Get device list
   */
  async getListDevice(): Promise<DeviceList[]> {
    const response = await get<DeviceList[]>(API_ENDPOINTS.DEVICE.LIST);
    return response.data;
  },
  /**
   * Create device
   */
  async createDevice(payload: UpsertDevice): Promise<DeviceList> {
    const response = await post<DeviceList, UpsertDevice>(API_ENDPOINTS.DEVICE.CREATE, payload);
    return response.data;
  },

  /**
   * Update device
   */
  async updateDevice(deviceId: string, payload: UpsertDevice): Promise<DeviceList> {
    const response = await put<DeviceList, UpsertDevice>(
      API_ENDPOINTS.DEVICE.UPDATE(deviceId),
      payload,
    );
    return response.data;
  },

  /**
   * Delete device
   */
  async deleteDevice(deviceId: string): Promise<void> {
    const response = await del<void>(API_ENDPOINTS.DEVICE.DELETE(deviceId));
    return response.data;
  },
};
