import queryString from "query-string";

import type {
  ApiResponse,
  DeviceFilterQuery,
  DeviceList,
  DeviceListResponse,
  DeviceMakerListResponse,
  DeviceRequestDelete,
  UpsertDevice,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { del, get, post, put } from "@/services/axios";

export const deviceService = {
  /**
   * Get device list
   */
  async getListDevice(filter?: DeviceFilterQuery): Promise<DeviceListResponse> {
    const queryParams = filter ? queryString.stringify(filter) : "";
    const response = await get<DeviceListResponse>(`${API_ENDPOINTS.DEVICE.LIST}?${queryParams}`);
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
  async deleteDevice(dto: DeviceRequestDelete[]): Promise<ApiResponse<void>> {
    return await del<void>(API_ENDPOINTS.DEVICE.DELETE, { data: dto });
  },
  /**
   * Get device maker list
   */
  async getListDeviceMaker(): Promise<DeviceMakerListResponse> {
    const response = await get<DeviceMakerListResponse>(API_ENDPOINTS.DEVICE.MAKER_LIST);
    return response.data;
  },
};
