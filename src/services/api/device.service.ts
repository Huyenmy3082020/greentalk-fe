import queryString from "query-string";

import type {
  ApiResponse,
  DeviceFilterQuery,
  DeviceListResponse,
  DeviceMakerListResponse,
  DeviceRequestDelete,
  DeviceInfo,
  Device,
  UpsertDevice,
  DeviceDataBase,
  ApiListData,
  DeviceDataResponse,
  DeviceDataParams,
  DeviceDataBaseParams,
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
   * Get device maker list
   */
  async getDeviceMakerList(): Promise<DeviceMakerListResponse> {
    const response = await get<DeviceMakerListResponse>(API_ENDPOINTS.DEVICE.GET_MAKER_LIST);
    return response.data;
  },
  /**
   * Get device info list
   */
  async getDeviceInfoList(isUpdate: boolean = false): Promise<ApiListData<DeviceInfo>> {
    const response = await get<ApiListData<DeviceInfo>>(
      `${API_ENDPOINTS.DEVICE.GET_INFO_LIST}?isUpdate=${isUpdate}`,
    );
    return response.data;
  },
  /**
   * Get device data list
   */
  async getDeviceDataList(params: DeviceDataParams): Promise<DeviceDataResponse> {
    const queryParams = params ? queryString.stringify(params) : "";
    const response = await get<DeviceDataResponse>(
      `${API_ENDPOINTS.DEVICE.GET_DATA_LIST}?${queryParams}`,
    );
    return response.data;
  },
  /**
   * Get device data base list
   */
  async getDeviceDataBaseList(params: DeviceDataBaseParams): Promise<DeviceDataBase> {
    const queryParams = params ? queryString.stringify(params) : "";
    const response = await get<DeviceDataBase>(
      `${API_ENDPOINTS.DEVICE.GET_DATA_BASE_LIST}?${queryParams}`,
    );
    return response.data;
  },

  /**
   * Create device
   */
  async createDevice(payload: UpsertDevice): Promise<Device> {
    const response = await post<Device, UpsertDevice>(API_ENDPOINTS.DEVICE.CREATE, payload);
    return response.data;
  },

  /**
   * Update device
   */
  async updateDevice(deviceId: string, payload: UpsertDevice): Promise<Device> {
    const response = await put<Device, UpsertDevice>(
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
