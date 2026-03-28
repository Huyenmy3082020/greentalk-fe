import { get, post } from "../axios";

import type {
  pcsDeviceResponse,
  pcsStatusParams,
  pcsStatusResponsive,
  pcStatusSearchParams,
  pcStatusSearchResponsive,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const pcsStatusService = {
  async getPcsStatusList(): Promise<pcsDeviceResponse> {
    const response = await get<pcsDeviceResponse>(API_ENDPOINTS.PCS_STATUS.GET_PCS_DEVICE);
    return response.data;
  },
  async getPcsStatus(body: pcsStatusParams): Promise<pcsStatusResponsive> {
    const response = await post<pcsStatusResponsive>(API_ENDPOINTS.PCS_STATUS.GET_PCS_STATUS, body);
    return response.data;
  },
  async getPcsStatusSearch(body: pcStatusSearchParams): Promise<pcStatusSearchResponsive> {
    const response = await post<pcStatusSearchResponsive>(
      `${API_ENDPOINTS.PCS_STATUS.GET_PCS_SEARCH}`,
      body,
    );
    return response.data;
  },
};
