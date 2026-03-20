import queryString from "query-string";

import type {
  ApiResponse,
  DeviceFilterQuery,
  DeviceListResponse,
  DeviceMakerListResponse,
  DeviceRequestDelete,
  DeviceInfo,
  DeviceSaveRequest,
  DeviceDataBase,
  ApiListData,
  DeviceDataResponse,
  DeviceDataParams,
  DeviceDataBaseParams,
  DeviceType,
  DeviceTypeParams,
  DeviceInfoByType,
  DeviceInfoByTypeParams,
  DeviceSettingItem,
  DeviceSettingParams,
  DeviceParent,
  DeviceParentParams,
  DeviceCtRating,
  DeviceCtRatingParams,
  DeviceSamplingTime,
  DeviceSamplingTimeParams,
  DeviceSaveResponse,
  DeviceDetailResponse,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";
import { del, get, post } from "@/services/axios";

export const deviceService = {
  /**
   * Description: Get device list
   * @param {DeviceFilterQuery} filter - filter parameters
   * @returns {Promise<DeviceListResponse>} - device list
   */
  async getListDevice(filter?: DeviceFilterQuery): Promise<DeviceListResponse> {
    const queryParams = filter
      ? queryString.stringify(filter, { skipEmptyString: true, skipNull: true })
      : "";
    const url = queryParams
      ? `${API_ENDPOINTS.DEVICE.GET_LIST}?${queryParams}`
      : API_ENDPOINTS.DEVICE.GET_LIST;
    const response = await get<DeviceListResponse>(url);
    return response.data;
  },

  /**
   * Description: Get device maker list
   * @returns {Promise<DeviceMakerListResponse>} - maker list
   */
  async getDeviceMakerList(): Promise<DeviceMakerListResponse> {
    const response = await get<DeviceMakerListResponse>(API_ENDPOINTS.DEVICE.GET_MAKER_LIST);
    return response.data;
  },

  /**
   * Description: Get device info list (product templates)
   * @param {boolean} isUpdate - whether for update mode
   * @returns {Promise<ApiListData<DeviceInfo>>} - device info list
   */
  async getDeviceInfoList(isUpdate: boolean = false): Promise<ApiListData<DeviceInfo>> {
    const response = await get<ApiListData<DeviceInfo>>(
      `${API_ENDPOINTS.DEVICE.GET_INFO_LIST}?isUpdate=${isUpdate}`,
    );
    return response.data;
  },

  /**
   * Description: Get device data list
   * @param {DeviceDataParams} params - query parameters
   * @returns {Promise<DeviceDataResponse>} - device data
   */
  async getDeviceDataList(params: DeviceDataParams): Promise<DeviceDataResponse> {
    const queryParams = params ? queryString.stringify(params) : "";
    const response = await get<DeviceDataResponse>(
      `${API_ENDPOINTS.DEVICE.GET_DATA_LIST}?${queryParams}`,
    );
    return response.data;
  },

  /**
   * Description: Get device data base list
   * @param {DeviceDataBaseParams} params - query parameters
   * @returns {Promise<DeviceDataBase>} - data base
   */
  async getDeviceDataBaseList(params: DeviceDataBaseParams): Promise<DeviceDataBase> {
    const queryParams = params ? queryString.stringify(params) : "";
    const response = await get<DeviceDataBase>(
      `${API_ENDPOINTS.DEVICE.GET_DATA_BASE_LIST}?${queryParams}`,
    );
    return response.data;
  },

  /**
   * Description: Save (create/update) device — upsert via POST
   * @param {DeviceSaveRequest} payload - device data (deviceId=0 for create)
   * @returns {Promise<ApiResponse<DeviceSaveResponse>>} - save result
   */
  async saveDevice(payload: DeviceSaveRequest): Promise<ApiResponse<DeviceSaveResponse>> {
    return await post<DeviceSaveResponse, DeviceSaveRequest>(API_ENDPOINTS.DEVICE.SAVE, payload);
  },

  /**
   * Description: Save (create/update) device — upsert via POST
   * @param {DeviceSaveRequest} payload - device data (deviceId=0 for create)
   * @returns {Promise<ApiResponse<DeviceSaveResponse>>} - save result
   */
  async updateDevice(
    payload: Omit<DeviceSaveRequest, "deviceInfoId" | "parentDeviceId" | "properties" | "sampling">,
  ): Promise<ApiResponse<DeviceSaveResponse>> {
    return await post<
      DeviceSaveResponse,
      Omit<DeviceSaveRequest, "deviceInfoId" | "parentDeviceId" | "properties" | "sampling">
    >(API_ENDPOINTS.DEVICE.UPDATE, payload);
  },

  /**
   * Description: Delete device
   * @param {DeviceRequestDelete[]} dto - list of devices to delete
   * @returns {Promise<ApiResponse<void>>} - delete result
   */
  async deleteDevice(dto: DeviceRequestDelete[]): Promise<ApiResponse<void>> {
    return await del<void>(API_ENDPOINTS.DEVICE.DELETE, { data: dto });
  },

  /**
   * Description: Get device type list by maker
   * @param {DeviceTypeParams} params - { dmid }
   * @returns {Promise<ApiResponse<DeviceType[]>>} - device types
   */
  async getDeviceTypeList(params: DeviceTypeParams): Promise<ApiResponse<DeviceType[]>> {
    const queryParams = queryString.stringify(params);
    return await get<DeviceType[]>(`${API_ENDPOINTS.DEVICE.GET_DEVICE_TYPE}?${queryParams}`);
  },

  /**
   * Description: Get device info by type (product templates for a device type)
   * @param {DeviceInfoByTypeParams} params - { dtid }
   * @returns {Promise<ApiResponse<DeviceInfoByType[]>>} - product list
   */
  async getDeviceInfoByType(
    params: DeviceInfoByTypeParams,
  ): Promise<ApiResponse<DeviceInfoByType[]>> {
    const queryParams = queryString.stringify(params);
    return await get<DeviceInfoByType[]>(
      `${API_ENDPOINTS.DEVICE.GET_DEVICE_INFO_BY_TYPE}?${queryParams}`,
    );
  },

  /**
   * Description: Get device setting items (dynamic properties for a product template)
   * @param {DeviceSettingParams} params - { diid }
   * @returns {Promise<ApiResponse<DeviceSettingItem[]>>} - setting items
   */
  async getDeviceSetting(params: DeviceSettingParams): Promise<ApiResponse<DeviceSettingItem[]>> {
    const queryParams = queryString.stringify(params);
    return await get<DeviceSettingItem[]>(
      `${API_ENDPOINTS.DEVICE.GET_DEVICE_SETTING}?${queryParams}`,
    );
  },

  /**
   * Description: Get parent device list (potential parents for a product template)
   * @param {DeviceParentParams} params - { diid }
   * @returns {Promise<ApiResponse<DeviceParent[]>>} - parent devices
   */
  async getParentDevices(params: DeviceParentParams): Promise<ApiResponse<DeviceParent[]>> {
    const queryParams = queryString.stringify(params);
    return await get<DeviceParent[]>(`${API_ENDPOINTS.DEVICE.GET_PARENT_DEVICES}?${queryParams}`);
  },

  /**
   * Description: Get CT rating list for a product template
   * @param {DeviceCtRatingParams} params - { diid }
   * @returns {Promise<ApiResponse<DeviceCtRating[]>>} - ct ratings
   */
  async getCtRating(params: DeviceCtRatingParams): Promise<ApiResponse<DeviceCtRating[]>> {
    const queryParams = queryString.stringify(params);
    return await get<DeviceCtRating[]>(`${API_ENDPOINTS.DEVICE.GET_CT_RATING}?${queryParams}`);
  },

  /**
   * Description: Get sampling time configuration for a product template
   * @param {DeviceSamplingTimeParams} params - { diid }
   * @returns {Promise<ApiResponse<DeviceSamplingTime>>} - sampling time config
   */
  async getSamplingTime(
    params: DeviceSamplingTimeParams,
  ): Promise<ApiResponse<DeviceSamplingTime>> {
    const queryParams = queryString.stringify(params);
    return await get<DeviceSamplingTime>(
      `${API_ENDPOINTS.DEVICE.GET_SAMPLING_TIME}?${queryParams}`,
    );
  },

  /**
   * Description: Get device detail
   * @param {string} deviceId
   * @returns {Promise<ApiResponse<DeviceDetailResponse>>} - device details
   */
  async getDetailDevice(deviceId: string): Promise<ApiResponse<DeviceDetailResponse>> {
    return await get<DeviceDetailResponse>(API_ENDPOINTS.DEVICE.GET_DETAIL_DEVICE(deviceId));
  },
};
