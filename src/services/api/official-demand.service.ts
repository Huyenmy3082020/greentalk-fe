import { get, post } from "../axios";

import type {
  ODPathParams,
  ODBaseData,
  ODAnticipationData,
  ODPowerData,
  ODActualData,
  ODActualRequestBody,
} from "@/types";

import { API_ENDPOINTS } from "@/lib/configs";

export const officialDemandService = {
  /**
   * Get Base Information Official Demand
   */
  async getODBase(pathParams: ODPathParams): Promise<ODBaseData> {
    const response = await get<ODBaseData>(
      API_ENDPOINTS.OFFICIAL_DEMAND.GET_BASE(pathParams.pointId),
    );
    return response.data;
  },

  /**
   * Get Anticipation Chart Data
   */
  async getODAnticipation(pathParams: ODPathParams): Promise<ODAnticipationData> {
    const response = await get<ODAnticipationData>(
      API_ENDPOINTS.OFFICIAL_DEMAND.GET_ANTICIPATION(pathParams.pointId),
    );
    return response.data;
  },

  /**
   * Get Electric Chart Data
   */
  async getODPower(pathParams: ODPathParams): Promise<ODPowerData> {
    const response = await get<ODPowerData>(
      API_ENDPOINTS.OFFICIAL_DEMAND.GET_POWER(pathParams.pointId),
    );
    return response.data;
  },

  /**
   * Get Actual Chart Data
   */
  async getODActual(
    pathParams: ODPathParams,
    requestBody: ODActualRequestBody,
  ): Promise<ODActualData> {
    const response = await post<ODActualData>(
      API_ENDPOINTS.OFFICIAL_DEMAND.GET_ACTUAL(pathParams.pointId),
      requestBody,
    );
    return response.data;
  },
};
